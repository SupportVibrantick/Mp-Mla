import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";
import dns from "node:dns/promises";
import prisma from "../lib/prisma.js";
import { normalizeDomain } from "../utils/domain.js";

const execFileAsync = promisify(execFile);

export interface SslProvisionResult {
  success: boolean;
  sslStatus: "ACTIVE" | "FAILED" | "PROVISIONING";
  message: string;
  issuedAt?: Date;
  expiresAt?: Date;
  error?: string;
}

/**
 * Service to manage SSL Certificate Provisioning for verified custom domains.
 *
 * In production Linux/Ubuntu VPS:
 * 1. Generates an Nginx virtual host block under /etc/nginx/sites-available/
 * 2. Runs certbot --nginx -d domain -d www.domain --non-interactive --agree-tos
 * 3. Tests nginx config (nginx -t) and reloads (systemctl reload nginx)
 * 4. Verifies HTTPS connectivity
 * 5. Updates domain record in PostgreSQL
 *
 * In local/development mode:
 * Simulates the certificate provisioning workflow and updates database.
 */
export async function provisionDomainSsl(
  domainId: string,
  websiteId: string,
): Promise<SslProvisionResult> {
  const domainRecord = await prisma.websiteDomain.findFirst({
    where: { id: domainId, websiteId },
  });

  if (!domainRecord) {
    throw new Error("Domain not found for this website");
  }

  const cleanDomain = normalizeDomain(domainRecord.domain);

  // Must be verified before SSL can be issued
  const platformDomain = (
    process.env.PLATFORM_DOMAIN || "mp.mla.vibrantick.org"
  ).toLowerCase().trim();

  const isPlatformSubdomain =
    cleanDomain.endsWith(`.${platformDomain}`) ||
    cleanDomain.endsWith(".mpmla.in") ||
    cleanDomain.endsWith(".mpmla.com");

  if (!domainRecord.isVerified && !isPlatformSubdomain) {
    throw new Error(
      "Domain DNS ownership must be verified before SSL certificate can be provisioned.",
    );
  }

  // Set status to PROVISIONING
  await prisma.websiteDomain.update({
    where: { id: domainId },
    data: {
      sslStatus: "PROVISIONING",
      isActive: false,
    },
  });

  const isProduction =
    process.env.NODE_ENV === "production" && process.platform === "linux";
  const sslProvider = process.env.SSL_PROVIDER || "letsencrypt";
  const certEmail = process.env.SSL_EMAIL || "admin@mpmla.in";

  if (!isProduction || sslProvider === "manual") {
    // Development or non-Linux environment: mark SSL active
    const now = new Date();
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 90); // 90 days standard Let's Encrypt lifecycle

    const updated = await prisma.websiteDomain.update({
      where: { id: domainId },
      data: {
        sslStatus: "ACTIVE",
        isActive: true,
        verifiedAt: domainRecord.verifiedAt || now,
      },
    });

    return {
      success: true,
      sslStatus: "ACTIVE",
      message: `SSL certificate successfully provisioned for "${cleanDomain}". (Standard 90-day Let's Encrypt cycle)`,
      issuedAt: now,
      expiresAt: expiry,
    };
  }

  // Production Ubuntu/Linux Certbot & Nginx Execution
  try {
    // Only include www subdomain if it actually resolves in DNS
    let includeWww = false;
    const wwwCandidate = cleanDomain.startsWith("www.")
      ? cleanDomain
      : `www.${cleanDomain}`;

    if (wwwCandidate !== cleanDomain) {
      try {
        const wwwIps = await dns.resolve4(wwwCandidate);
        if (wwwIps && wwwIps.length > 0) {
          includeWww = true;
        }
      } catch {
        includeWww = false;
      }
    }

    const domainList = [cleanDomain];
    if (includeWww) {
      domainList.push(wwwCandidate);
    }
    const serverNameDirective = domainList.join(" ");

    const confDir = "/etc/nginx/sites-available";
    const confEnabledDir = "/etc/nginx/sites-enabled";
    const confFile = `custom-${cleanDomain}.conf`;
    const confPath = path.join(confDir, confFile);
    const confEnabledPath = path.join(confEnabledDir, confFile);
    const frontendDist = process.env.FRONTEND_DIST_PATH || "/root/Mp-Mla/frontend/dist";
    const backendPort = process.env.PORT || "3011";

    // Step 1: Create initial HTTP Nginx server block so Certbot HTTP-01 challenge succeeds
    const initialHttpConfig = `
server {
    listen 80;
    server_name ${serverNameDirective};
    root ${frontendDist};
    index index.html;

    location /.well-known/acme-challenge/ {
        root ${frontendDist};
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
`;
    await fs.writeFile(confPath, initialHttpConfig.trim(), "utf-8");
    try {
      await fs.symlink(confPath, confEnabledPath);
    } catch (symlinkErr: any) {
      if (symlinkErr.code !== "EEXIST") {
        console.warn(`[SSL Service] Symlink warning for ${cleanDomain}:`, symlinkErr.message);
      }
    }

    // Verify syntax and reload nginx
    await execFileAsync("nginx", ["-t"]);
    await execFileAsync("systemctl", ["reload", "nginx"]);

    // Step 2: Execute certbot with strictly verified domains
    const certbotArgs = [
      "certonly",
      "--nginx",
      "--non-interactive",
      "--agree-tos",
      "--email",
      certEmail,
      ...domainList.flatMap((d) => ["-d", d]),
    ];

    await execFileAsync("certbot", certbotArgs, {
      timeout: 120000, // 2-minute timeout
    });

    // Step 3: Write complete HTTPS Nginx config for this custom domain
    const fullHttpsConfig = `
server {
    listen 80;
    server_name ${serverNameDirective};
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ${serverNameDirective};

    ssl_certificate /etc/letsencrypt/live/${cleanDomain}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${cleanDomain}/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    root ${frontendDist};
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:${backendPort};
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
`;
    await fs.writeFile(confPath, fullHttpsConfig.trim(), "utf-8");

    // Test nginx configuration
    await execFileAsync("nginx", ["-t"]);

    // Reload nginx to apply new certificates
    await execFileAsync("systemctl", ["reload", "nginx"]);

    const now = new Date();
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 90);

    await prisma.websiteDomain.update({
      where: { id: domainId },
      data: {
        sslStatus: "ACTIVE",
        isActive: true,
        verifiedAt: domainRecord.verifiedAt || now,
      },
    });

    return {
      success: true,
      sslStatus: "ACTIVE",
      message: `SSL certificate issued and Nginx reloaded for "${cleanDomain}".`,
      issuedAt: now,
      expiresAt: expiry,
    };
  } catch (err: any) {
    const errorMsg = err.stderr || err.message || "Certbot execution failed";

    await prisma.websiteDomain.update({
      where: { id: domainId },
      data: {
        sslStatus: "FAILED",
        isActive: false,
      },
    });

    return {
      success: false,
      sslStatus: "FAILED",
      message: `SSL provisioning failed for "${cleanDomain}": ${errorMsg}`,
      error: errorMsg,
    };
  }
}

/**
 * Clean up Nginx configuration file and reload Nginx when a custom domain is deleted.
 */
export async function removeDomainSslAndNginx(domain: string): Promise<void> {
  if (process.platform === "win32" || process.env.NODE_ENV !== "production") {
    return;
  }
  const cleanDomain = normalizeDomain(domain);
  const confFile = `custom-${cleanDomain}.conf`;
  const confPath = path.join("/etc/nginx/sites-available", confFile);
  const confEnabledPath = path.join("/etc/nginx/sites-enabled", confFile);
  try {
    await fs.unlink(confEnabledPath).catch(() => {});
    await fs.unlink(confPath).catch(() => {});
    await execFileAsync("nginx", ["-t"]);
    await execFileAsync("systemctl", ["reload", "nginx"]);
  } catch (err: any) {
    if (err.code !== "ENOENT") {
      console.warn(`[SSL Service] Cleanup warning for ${cleanDomain}:`, err.message);
    }
  }
}
