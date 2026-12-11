import { useState, useEffect } from "react";
import { Link } from "wouter";
import api, {
  voterPortalSchemesApi,
  voterPortalHelplinesApi,
  voterPortalGrievancesApi,
} from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useSystemSettings } from "@/contexts/SettingsContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Phone,
  MapPin,
  User,
  Camera,
  Edit2,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  KeyRound,
  ArrowRight,
  UserCheck,
  FileText,
  Smartphone,
  Shield,
  Zap,
  Share2,
  Hash,
  ChevronRight,
  HelpCircle,
  Briefcase,
  HeartHandshake,
  Users,
  Plus,
  Trash2,
  Heart,
  PhoneCall,
  IndianRupee,
  Upload,
  ShieldAlert,
  X,
  Award,
  Landmark,
  Sparkles,
  Download,
  ExternalLink,
  Clock,
  Calendar,
  AlertCircle,
  Filter,
  ArrowUpRight,
  BookOpen,
  FileCheck,
  Check,
  Copy,
  MessageSquare,
  AlertTriangle,
  Send,
  Paperclip,
  Droplets,
  Waves,
  Lightbulb,
  HeartPulse,
  GraduationCap,
  Trees,
  Activity,
  RefreshCw,
  LayoutDashboard,
  Menu,
} from "lucide-react";
import { InteractiveMeshBackground } from "@/components/ui/InteractiveMeshBackground";

export default function VoterPortalPage() {
  const { toast } = useToast();
  const { settings } = useSystemSettings();

  // Auth State (Uses sessionStorage for enhanced voter verification security & session isolation)
  const [token, setToken] = useState<string | null>(
    () =>
      sessionStorage.getItem("voterToken") ||
      localStorage.getItem("voterToken"),
  );
  const [voter, setVoter] = useState<any | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(!!token);
  const [forcePasswordChange, setForcePasswordChange] =
    useState<boolean>(false);

  // Active Sidebar Navigation Section State
  const [activeSection, setActiveSection] = useState<
    | "overview"
    | "profile"
    | "verification"
    | "family"
    | "grievances"
    | "schemes"
    | "helplines"
  >("overview");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  // Application Login Tab State
  const [appNumberInput, setAppNumberInput] = useState("");
  const [appPasswordInput, setAppPasswordInput] = useState("");
  const [showAppPassword, setShowAppPassword] = useState(false);
  const [loggingInApp, setLoggingInApp] = useState(false);

  // Mobile Login Tab State
  const [mobileNumberInput, setMobileNumberInput] = useState("");
  const [mobilePasswordInput, setMobilePasswordInput] = useState("");
  const [showMobilePassword, setShowMobilePassword] = useState(false);
  const [loggingInMobile, setLoggingInMobile] = useState(false);

  // Profile Selector Modal State (Multi-constituency mobile login)
  const [profileSelectionModalOpen, setProfileSelectionModalOpen] =
    useState(false);
  const [pendingAccountId, setPendingAccountId] = useState<string>("");
  const [availableProfiles, setAvailableProfiles] = useState<any[]>([]);
  const [selectingProfile, setSelectingProfile] = useState(false);

  // EPIC Search Modal State
  const [epicModalOpen, setEpicModalOpen] = useState(false);
  const [searchEpicNumber, setSearchEpicNumber] = useState("");
  const [searchingEpic, setSearchingEpic] = useState(false);
  const [foundApplications, setFoundApplications] = useState<any[]>([]);

  // Forgot Password Modal State
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<"MOBILE" | "OTP">("MOBILE");
  const [forgotMobile, setForgotMobile] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [showForgotNewPassword, setShowForgotNewPassword] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);

  // Force Change Password Modal State
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // Edit Profile Details Modal State
  const [editProfileModalOpen, setEditProfileModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editRelativeName, setEditRelativeName] = useState("");
  const [editRelationType, setEditRelationType] = useState("F");
  const [editGender, setEditGender] = useState("MALE");
  const [editAge, setEditAge] = useState("");
  const [editHouseNo, setEditHouseNo] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editLocality, setEditLocality] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editBloodGroup, setEditBloodGroup] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Photo Upload State
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Aadhaar Identity Verification State
  const [verificationInfo, setVerificationInfo] = useState<any | null>(null);
  const [aadhaarModalOpen, setAadhaarModalOpen] = useState(false);
  const [aadhaarNumInput, setAadhaarNumInput] = useState("");
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [uploadingAadhaar, setUploadingAadhaar] = useState(false);

  // Family & Household Portal State
  const [familyMembers, setFamilyMembers] = useState<any[]>([]);
  const [loadingFamily, setLoadingFamily] = useState(false);
  const [portalFamilyModalOpen, setPortalFamilyModalOpen] = useState(false);
  const [editingPortalMember, setEditingPortalMember] = useState<any>(null);
  const [savingPortalMember, setSavingPortalMember] = useState(false);

  const initialPortalMemberForm = {
    name: "",
    relationType: "SPOUSE",
    relationCustom: "",
    gender: "FEMALE",
    dateOfBirth: "",
    age: "",
    phone: "",
    email: "",
    photoUrl: "",
    voterIdNumber: "",
    isDependent: false,
    isEmergencyContact: false,
    sameAddress: true,
    address: "",
    bloodGroup: "",
    occupationCategory: "PRIVATE_EMPLOYEE",
    occupationTitle: "",
    workingOrganization: "",
    workingDescription: "",
    incomeRange: "NOT_DISCLOSED",
    remarks: "",
  };

  const [portalMemberForm, setPortalMemberForm] = useState(
    initialPortalMemberForm,
  );

  const fetchPortalFamily = async () => {
    if (!token) return;
    setLoadingFamily(true);
    try {
      const res = await api.get("/public/voter-portal/family", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success) {
        setFamilyMembers(res.data.data || []);
      }
    } catch (err) {
      console.error("Error loading family in portal:", err);
    } finally {
      setLoadingFamily(false);
    }
  };

  useEffect(() => {
    if (voter && token) {
      fetchPortalFamily();
    }
  }, [voter, token]);

  // ══════════════════════════════════════════════════════════
  // Emergency Helplines & Constituency Services State
  // ══════════════════════════════════════════════════════════
  const [portalHelplines, setPortalHelplines] = useState<any[]>([]);
  const [loadingPortalHelplines, setLoadingPortalHelplines] =
    useState<boolean>(false);
  const [portalHelplineCategory, setPortalHelplineCategory] =
    useState<string>("ALL");
  const [portalHelplineSearch, setPortalHelplineSearch] = useState<string>("");
  const [portalCopiedNumber, setPortalCopiedNumber] = useState<string | null>(
    null,
  );

  const fetchPortalHelplines = async () => {
    if (!token) return;
    setLoadingPortalHelplines(true);
    try {
      const res = await voterPortalHelplinesApi.list(
        {
          category:
            portalHelplineCategory !== "ALL"
              ? portalHelplineCategory
              : undefined,
          search: portalHelplineSearch.trim() || undefined,
        },
        token,
      );
      if (res.data?.success) {
        setPortalHelplines(res.data.data || []);
      }
    } catch (err) {
      console.error("Error fetching helplines in voter portal:", err);
    } finally {
      setLoadingPortalHelplines(false);
    }
  };

  useEffect(() => {
    if (voter && token) {
      fetchPortalHelplines();
    }
  }, [voter, token, portalHelplineCategory]);

  useEffect(() => {
    if (!voter || !token) return;
    const timer = setTimeout(() => {
      fetchPortalHelplines();
    }, 300);
    return () => clearTimeout(timer);
  }, [portalHelplineSearch]);

  const handlePortalCopyNumber = (phone: string) => {
    navigator.clipboard.writeText(phone);
    setPortalCopiedNumber(phone);
    toast({ title: "Copied", description: `${phone} copied to clipboard.` });
    setTimeout(() => setPortalCopiedNumber(null), 2000);
  };

  // ══════════════════════════════════════════════════════════
  // Government & Welfare Schemes State
  // ══════════════════════════════════════════════════════════
  const [schemes, setSchemes] = useState<any[]>([]);
  const [myApplications, setMyApplications] = useState<any[]>([]);
  const [loadingSchemes, setLoadingSchemes] = useState<boolean>(false);
  const [loadingMyApps, setLoadingMyApps] = useState<boolean>(false);
  const [schemeLevelFilter, setSchemeLevelFilter] = useState<string>("all");
  const [schemeSearch, setSchemeSearch] = useState<string>("");
  const [activeSchemeTab, setActiveSchemeTab] = useState<
    "available" | "my_applications"
  >("available");

  // Scheme Modals State
  const [selectedSchemeForDetail, setSelectedSchemeForDetail] = useState<
    any | null
  >(null);
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);

  const [selectedSchemeForApply, setSelectedSchemeForApply] = useState<
    any | null
  >(null);
  const [applyModalOpen, setApplyModalOpen] = useState<boolean>(false);
  const [applyForMemberType, setApplyForMemberType] = useState<
    "SELF" | "FAMILY_MEMBER"
  >("SELF");
  const [applyFamilyMemberId, setApplyFamilyMemberId] = useState<string>("");
  const [applyNotes, setApplyNotes] = useState<string>("");
  const [submittingSchemeApp, setSubmittingSchemeApp] =
    useState<boolean>(false);

  const fetchSchemes = async () => {
    setLoadingSchemes(true);
    try {
      const res = await voterPortalSchemesApi.list(
        {
          tenantId: voter?.tenantId,
          level: schemeLevelFilter !== "all" ? schemeLevelFilter : undefined,
          search: schemeSearch.trim() || undefined,
        },
        token || undefined,
      );
      if (res.data?.success) {
        setSchemes(res.data.data || []);
      }
    } catch (err) {
      console.error("Error fetching schemes in voter portal:", err);
    } finally {
      setLoadingSchemes(false);
    }
  };

  const fetchMyApplications = async () => {
    if (!token) return;
    setLoadingMyApps(true);
    try {
      const res = await voterPortalSchemesApi.getMyApplications(token);
      if (res.data?.success) {
        setMyApplications(res.data.data || []);
      }
    } catch (err) {
      console.error("Error fetching my scheme applications:", err);
    } finally {
      setLoadingMyApps(false);
    }
  };

  useEffect(() => {
    if (voter && token) {
      fetchSchemes();
      fetchMyApplications();
    }
  }, [voter, token, schemeLevelFilter]);

  // Handle Search Debounce / Direct Trigger
  useEffect(() => {
    if (!voter || !token) return;
    const timer = setTimeout(() => {
      fetchSchemes();
    }, 300);
    return () => clearTimeout(timer);
  }, [schemeSearch]);

  const handleApplyScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchemeForApply || !token) return;
    setSubmittingSchemeApp(true);
    try {
      const payload: any = {
        applyFor: applyForMemberType,
        familyMemberId:
          applyForMemberType === "FAMILY_MEMBER"
            ? applyFamilyMemberId
            : undefined,
        notes: applyNotes.trim() || undefined,
      };

      const res = await voterPortalSchemesApi.apply(
        selectedSchemeForApply.id,
        payload,
        token,
      );
      if (res.data?.success) {
        toast({
          title: "Application Submitted Successfully! 🎉",
          description:
            res.data.message ||
            `Application ${res.data.data?.applicationNumber} registered.`,
          className: "bg-emerald-600 text-white font-bold",
        });
        setApplyModalOpen(false);
        setApplyNotes("");
        setApplyForMemberType("SELF");
        setApplyFamilyMemberId("");
        fetchSchemes();
        fetchMyApplications();
        setActiveSchemeTab("my_applications");
      }
    } catch (err: any) {
      toast({
        title: "Application Failed",
        description:
          err.response?.data?.message || "Failed to submit scheme application.",
        variant: "destructive",
      });
    } finally {
      setSubmittingSchemeApp(false);
    }
  };

  // ══════════════════════════════════════════════════════════
  // Constituency Grievance & Citizen Requests State (Card 6)
  // ══════════════════════════════════════════════════════════
  const [activeGrievanceTab, setActiveGrievanceTab] = useState<
    "submit" | "my_list"
  >("submit");
  const [portalGrievances, setPortalGrievances] = useState<any[]>([]);
  const [loadingGrievances, setLoadingGrievances] = useState<boolean>(false);
  const [grievanceStats, setGrievanceStats] = useState<{
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    rejected: number;
  }>({ total: 0, open: 0, inProgress: 0, resolved: 0, rejected: 0 });
  const [grievanceMeta, setGrievanceMeta] = useState<any>({
    categories: [],
    priorities: ["LOW", "MEDIUM", "HIGH", "URGENT"],
    departments: [],
    voterWard: null,
    tenant: null,
  });
  const [loadingGrievanceMeta, setLoadingGrievanceMeta] =
    useState<boolean>(false);
  const [grievanceStatusFilter, setGrievanceStatusFilter] =
    useState<string>("ALL");
  const [grievanceSearch, setGrievanceSearch] = useState<string>("");
  const [copiedTicketNumber, setCopiedTicketNumber] = useState<string | null>(
    null,
  );

  // Form State
  const [grvSubject, setGrvSubject] = useState<string>("");
  const [grvCategory, setGrvCategory] = useState<string>("");
  const [grvSubcategory, setGrvSubcategory] = useState<string>("");
  const [grvDepartmentId, setGrvDepartmentId] = useState<string>("");
  const [grvPriority, setGrvPriority] = useState<string>("MEDIUM");
  const [grvLocation, setGrvLocation] = useState<string>("");
  const [grvDescription, setGrvDescription] = useState<string>("");
  const [grvAttachments, setGrvAttachments] = useState<any[]>([]);
  const [uploadingGrvFile, setUploadingGrvFile] = useState<boolean>(false);
  const [submittingGrievance, setSubmittingGrievance] =
    useState<boolean>(false);

  // Detail Modal State
  const [selectedGrievanceForDetail, setSelectedGrievanceForDetail] = useState<
    any | null
  >(null);
  const [grievanceDetailOpen, setGrievanceDetailOpen] =
    useState<boolean>(false);
  const [loadingGrievanceDetail, setLoadingGrievanceDetail] =
    useState<boolean>(false);

  // Fetch Grievance Meta
  const fetchGrievanceMeta = async () => {
    if (!token) return;
    setLoadingGrievanceMeta(true);
    try {
      const res = await voterPortalGrievancesApi.getMeta(token);
      if (res.data?.success) {
        setGrievanceMeta(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching grievance meta:", err);
    } finally {
      setLoadingGrievanceMeta(false);
    }
  };

  // Fetch Voter's Grievances
  const fetchMyGrievances = async () => {
    if (!token) return;
    setLoadingGrievances(true);
    try {
      const res = await voterPortalGrievancesApi.getMyGrievances(token);
      if (res.data?.success) {
        setPortalGrievances(res.data.data || []);
        if (res.data.stats) {
          setGrievanceStats(res.data.stats);
        }
      }
    } catch (err) {
      console.error("Error fetching voter grievances:", err);
    } finally {
      setLoadingGrievances(false);
    }
  };

  useEffect(() => {
    if (voter && token) {
      fetchGrievanceMeta();
      fetchMyGrievances();
    }
  }, [voter, token]);

  // Handle Attachment Upload
  const handleUploadGrvAttachment = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Maximum attachment file size is 10 MB.",
        variant: "destructive",
      });
      return;
    }

    setUploadingGrvFile(true);
    try {
      const res = await voterPortalGrievancesApi.uploadAttachment(file, token);
      if (res.data?.success) {
        setGrvAttachments((prev) => [...prev, res.data.data]);
        toast({
          title: "File Attached",
          description: `${file.name} uploaded successfully as evidence.`,
        });
      }
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description: err.response?.data?.message || "Failed to upload file.",
        variant: "destructive",
      });
    } finally {
      setUploadingGrvFile(false);
      e.target.value = "";
    }
  };

  const handleRemoveGrvAttachment = (idxToRemove: number) => {
    setGrvAttachments((prev) => prev.filter((_, idx) => idx !== idxToRemove));
  };

  // Submit Grievance
  const handleSubmitGrievance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    if (!grvSubject.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter the subject/title of your issue.",
        variant: "destructive",
      });
      return;
    }
    if (!grvCategory) {
      toast({
        title: "Validation Error",
        description: "Please select a grievance category.",
        variant: "destructive",
      });
      return;
    }
    if (!grvDescription.trim()) {
      toast({
        title: "Validation Error",
        description: "Please provide a detailed description of your issue.",
        variant: "destructive",
      });
      return;
    }

    setSubmittingGrievance(true);
    try {
      const payload = {
        subject: grvSubject.trim(),
        category: grvCategory,
        subcategory: grvSubcategory || undefined,
        departmentId: grvDepartmentId || undefined,
        priority: grvPriority,
        locationAddress: grvLocation.trim() || undefined,
        description: grvDescription.trim(),
        attachments: grvAttachments,
      };

      const res = await voterPortalGrievancesApi.submit(payload, token);
      if (res.data?.success) {
        toast({
          title: "Grievance Registered Successfully!",
          description: `Ticket No: ${res.data.data.ticketNumber}. It has been forwarded to the representative's office.`,
          className: "bg-emerald-600 text-white font-bold",
        });

        // Reset form
        setGrvSubject("");
        setGrvCategory("");
        setGrvSubcategory("");
        setGrvDepartmentId("");
        setGrvPriority("MEDIUM");
        setGrvLocation("");
        setGrvDescription("");
        setGrvAttachments([]);

        // Refresh and switch to "My Grievances" tab
        fetchMyGrievances();
        setActiveGrievanceTab("my_list");
      }
    } catch (err: any) {
      toast({
        title: "Submission Failed",
        description:
          err.response?.data?.message ||
          "Could not register grievance. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmittingGrievance(false);
    }
  };

  const handleViewGrievanceDetail = async (item: any) => {
    setSelectedGrievanceForDetail(item);
    setGrievanceDetailOpen(true);
    if (!token) return;
    try {
      setLoadingGrievanceDetail(true);
      const res = await voterPortalGrievancesApi.getDetail(item.id, token);
      if (res.data?.success) {
        setSelectedGrievanceForDetail(res.data.data);
      }
    } catch (err) {
      console.error("Error loading grievance details:", err);
    } finally {
      setLoadingGrievanceDetail(false);
    }
  };

  const handleCopyTicket = (ticket: string) => {
    navigator.clipboard.writeText(ticket);
    setCopiedTicketNumber(ticket);
    toast({
      title: "Ticket Copied",
      description: `${ticket} copied to clipboard.`,
    });
    setTimeout(() => setCopiedTicketNumber(null), 2000);
  };

  const handleSavePortalMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingPortalMember(true);
    try {
      if (editingPortalMember) {
        const res = await api.put(
          `/public/voter-portal/family/${editingPortalMember.id}`,
          portalMemberForm,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (res.data?.success) {
          toast({
            title: "Updated",
            description: "Family member updated successfully.",
          });
        }
      } else {
        const res = await api.post(
          "/public/voter-portal/family",
          portalMemberForm,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (res.data?.success) {
          toast({
            title: "Added",
            description: "Family member added successfully.",
          });
        }
      }
      setPortalFamilyModalOpen(false);
      setEditingPortalMember(null);
      setPortalMemberForm(initialPortalMemberForm);
      fetchPortalFamily();
    } catch (err: any) {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || "Failed to save family member.",
        variant: "destructive",
      });
    } finally {
      setSavingPortalMember(false);
    }
  };

  const handleDeletePortalMember = async (id: string) => {
    if (!token) return;
    try {
      const res = await api.delete(`/public/voter-portal/family/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success) {
        toast({ title: "Deleted", description: "Family member removed." });
        fetchPortalFamily();
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || "Failed to delete family member.",
        variant: "destructive",
      });
    }
  };

  // Fetch logged in voter profile on mount or token change
  useEffect(() => {
    if (!token) {
      setVoter(null);
      setLoadingProfile(false);
      return;
    }

    async function fetchProfile() {
      setLoadingProfile(true);
      try {
        const response = await api.get("/public/voter-portal/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.data?.success) {
          setVoter(response.data.data);
          if (response.data.data.forcePasswordChange) {
            setForcePasswordChange(true);
          }
          if (response.data.data.latestVerification) {
            setVerificationInfo(response.data.data.latestVerification);
          }
        }
      } catch (err: any) {
        toast({
          title: "Session Expired",
          description: "Please log in again.",
          variant: "destructive",
        });
        handleLogout();
      } finally {
        setLoadingProfile(false);
      }
    }

    const fetchVerification = async () => {
      try {
        const res = await api.get("/public/voter-portal/verification", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.success && res.data.data.latestVerification) {
          setVerificationInfo(res.data.data.latestVerification);
        }
      } catch (err) {
        console.error("Error loading verification status:", err);
      }
    };

    fetchProfile();
    fetchVerification();
  }, [token]);

  const handleLogout = () => {
    sessionStorage.removeItem("voterToken");
    localStorage.removeItem("voterToken");
    setToken(null);
    setVoter(null);
    setForcePasswordChange(false);
  };

  // 1. Application Login
  const handleApplicationLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appNumberInput.trim() || !appPasswordInput.trim()) {
      toast({
        title: "Error",
        description: "Please enter Application Number and Password.",
        variant: "destructive",
      });
      return;
    }

    setLoggingInApp(true);
    try {
      const res = await api.post("/public/voter-portal/login/application", {
        applicationNumber: appNumberInput.trim(),
        password: appPasswordInput.trim(),
      });

      if (res.data?.success) {
        const {
          accessToken,
          forcePasswordChange: forceChange,
          voter: voterData,
        } = res.data.data;
        sessionStorage.setItem("voterToken", accessToken);
        localStorage.setItem("voterToken", accessToken);
        setToken(accessToken);
        setVoter(voterData);
        if (forceChange) {
          setForcePasswordChange(true);
        }
        toast({
          title: "Welcome!",
          description: `Logged in as ${voterData.name}`,
        });
      }
    } catch (err: any) {
      toast({
        title: "Login Failed",
        description:
          err.response?.data?.message ||
          "Invalid Application Number or Password",
        variant: "destructive",
      });
    } finally {
      setLoggingInApp(false);
    }
  };

  // 2. Mobile Login
  const handleMobileLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobileNumberInput.trim() || !mobilePasswordInput.trim()) {
      toast({
        title: "Error",
        description: "Please enter Mobile Number and Password.",
        variant: "destructive",
      });
      return;
    }

    setLoggingInMobile(true);
    try {
      const res = await api.post("/public/voter-portal/login/mobile", {
        mobileNumber: mobileNumberInput.trim(),
        password: mobilePasswordInput.trim(),
      });

      if (res.data?.success) {
        const data = res.data.data;

        if (data.requiresProfileSelection) {
          setPendingAccountId(data.voterAccountId);
          setAvailableProfiles(data.profiles);
          setProfileSelectionModalOpen(true);
        } else {
          sessionStorage.setItem("voterToken", data.accessToken);
          localStorage.setItem("voterToken", data.accessToken);
          setToken(data.accessToken);
          setVoter(data.voter);
          if (data.forcePasswordChange) {
            setForcePasswordChange(true);
          }
          toast({
            title: "Welcome!",
            description: `Logged in as ${data.voter.name}`,
          });
        }
      }
    } catch (err: any) {
      toast({
        title: "Login Failed",
        description:
          err.response?.data?.message || "Invalid Mobile Number or Password",
        variant: "destructive",
      });
    } finally {
      setLoggingInMobile(false);
    }
  };

  // 3. Select Profile from Multi-Constituency Mobile Login
  const handleSelectProfile = async (membershipId: string) => {
    setSelectingProfile(true);
    try {
      const res = await api.post("/public/voter-portal/select-profile", {
        voterAccountId: pendingAccountId,
        membershipId,
      });

      if (res.data?.success) {
        const {
          accessToken,
          forcePasswordChange: forceChange,
          voter: voterData,
        } = res.data.data;
        sessionStorage.setItem("voterToken", accessToken);
        localStorage.setItem("voterToken", accessToken);
        setToken(accessToken);
        setVoter(voterData);
        if (forceChange) {
          setForcePasswordChange(true);
        }
        setProfileSelectionModalOpen(false);
        toast({
          title: "Profile Selected",
          description: `Active profile: ${voterData.name} (${voterData.constituencyName})`,
        });
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to select profile",
        variant: "destructive",
      });
    } finally {
      setSelectingProfile(false);
    }
  };

  // 4. Search Application Number by EPIC
  const handleSearchEpic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchEpicNumber.trim()) {
      toast({
        title: "Error",
        description: "Please enter your EPIC number.",
        variant: "destructive",
      });
      return;
    }

    setSearchingEpic(true);
    setFoundApplications([]);
    try {
      const res = await api.get(
        `/public/voter-portal/search-epic?epicNumber=${encodeURIComponent(searchEpicNumber.trim())}`,
      );
      if (res.data?.success) {
        const data = res.data.data;
        setFoundApplications(Array.isArray(data) ? data : [data]);
      }
    } catch (err: any) {
      toast({
        title: "Search Failed",
        description:
          err.response?.data?.message ||
          "No voter application found matching this EPIC number.",
        variant: "destructive",
      });
    } finally {
      setSearchingEpic(false);
    }
  };

  // 5. Send Forgot Password OTP
  const handleSendForgotOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotMobile.trim()) {
      toast({
        title: "Error",
        description: "Please enter your mobile number.",
        variant: "destructive",
      });
      return;
    }

    setSendingOtp(true);
    try {
      const res = await api.post(
        "/public/voter-portal/forgot-password/send-otp",
        {
          mobileNumber: forgotMobile.trim(),
        },
      );

      if (res.data?.success) {
        setForgotStep("OTP");
        toast({
          title: "OTP Sent",
          description:
            res.data.message ||
            "An OTP code has been sent to your registered mobile number.",
        });
        if (res.data.devOtp) {
          setForgotOtp(res.data.devOtp);
        }
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to send OTP",
        variant: "destructive",
      });
    } finally {
      setSendingOtp(false);
    }
  };

  // 6. Verify OTP & Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotOtp.trim() || !forgotNewPassword.trim()) {
      toast({
        title: "Error",
        description: "Please fill in the OTP and new password.",
        variant: "destructive",
      });
      return;
    }

    setResettingPassword(true);
    try {
      const res = await api.post(
        "/public/voter-portal/forgot-password/verify-reset",
        {
          mobileNumber: forgotMobile.trim(),
          otpCode: forgotOtp.trim(),
          newPassword: forgotNewPassword.trim(),
        },
      );

      if (res.data?.success) {
        toast({ title: "Success!", description: res.data.message });
        setForgotModalOpen(false);
        setForgotStep("MOBILE");
        setForgotMobile("");
        setForgotOtp("");
        setForgotNewPassword("");
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Invalid OTP code",
        variant: "destructive",
      });
    } finally {
      setResettingPassword(false);
    }
  };

  // 7. Change Password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPasswordInput || !newPasswordInput) {
      toast({
        title: "Error",
        description: "Please fill in all password fields.",
        variant: "destructive",
      });
      return;
    }

    if (newPasswordInput !== confirmPasswordInput) {
      toast({
        title: "Error",
        description: "New password and confirmation do not match.",
        variant: "destructive",
      });
      return;
    }

    setChangingPassword(true);
    try {
      const res = await api.post(
        "/public/voter-portal/change-password",
        {
          currentPassword: currentPasswordInput,
          newPassword: newPasswordInput,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (res.data?.success) {
        toast({
          title: "Password Updated",
          description: "Your password has been changed successfully.",
        });
        setForcePasswordChange(false);
        setChangePasswordModalOpen(false);
        setCurrentPasswordInput("");
        setNewPasswordInput("");
        setConfirmPasswordInput("");
        setVoter((prev: any) =>
          prev ? { ...prev, forcePasswordChange: false } : null,
        );
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to change password",
        variant: "destructive",
      });
    } finally {
      setChangingPassword(false);
    }
  };

  const isAadhaarVerified = Boolean(
    voter?.isIdentityVerified ||
    verificationInfo?.status === "VERIFIED" ||
    verificationInfo?.status === "SUBMITTED",
  );

  const navItems = [
    {
      id: "overview",
      label: "Dashboard Overview",
      sublabel: "Command Center",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: "profile",
      label: "My Profile & Voter ID",
      sublabel: "Personal & Booth Info",
      icon: User,
      badge: null,
    },
    {
      id: "verification",
      label: "Aadhaar Verification",
      sublabel: "Identity & Documents",
      icon: ShieldCheck,
      badge: isAadhaarVerified ? "Verified" : "Action Req",
      badgeColor: isAadhaarVerified
        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
        : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 animate-pulse",
    },
    {
      id: "grievances",
      label: "Grievances & Redressal",
      sublabel: "Submit & Track Issues",
      icon: AlertTriangle,
      badge: grievanceStats.total > 0 ? `${grievanceStats.open} Open` : null,
      badgeColor:
        "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    },
    {
      id: "schemes",
      label: "Welfare Schemes",
      sublabel: "Government Benefits",
      icon: Landmark,
      badge: schemes.length > 0 ? `${schemes.length}` : null,
      badgeColor:
        "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    },
    {
      id: "family",
      label: "Family Members",
      sublabel: "Household Records",
      icon: Users,
      badge: familyMembers.length > 0 ? `${familyMembers.length}` : null,
      badgeColor:
        "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    },
    {
      id: "helplines",
      label: "Emergency Helplines",
      sublabel: "Official 24x7 Desks",
      icon: PhoneCall,
      badge: "24x7",
      badgeColor:
        "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    },
  ];

  // 8. Open Edit Profile Modal
  const openEditProfileModal = () => {
    if (!voter) return;
    if (!isAadhaarVerified) {
      toast({
        title: "Aadhaar Verification Required 🔒",
        description:
          "Please upload your Aadhaar Card verification document first to unlock updating profile details.",
        variant: "destructive",
      });
      setAadhaarModalOpen(true);
      return;
    }
    setEditName(voter.name || "");
    setEditRelativeName(voter.relativeName || "");
    setEditRelationType(voter.relationType || "F");
    setEditGender(voter.gender || "MALE");
    setEditAge(voter.age ? String(voter.age) : "");
    setEditHouseNo(voter.houseNo || "");
    setEditAddress(voter.address || "");
    setEditLocality(voter.locality || "");
    setEditPhone(voter.phone || "");
    setEditBloodGroup(voter.bloodGroup || "");
    setEditProfileModalOpen(true);
  };

  // 8B. Upload Aadhaar Card Verification Handler
  const handleUploadAadhaar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    if (!aadhaarNumInput.trim() && !aadhaarFile) {
      toast({
        title: "Validation Error",
        description:
          "Please enter your 12-digit Aadhaar number or select your document file.",
        variant: "destructive",
      });
      return;
    }

    const cleanAadhaar = aadhaarNumInput.trim().replace(/\D/g, "");
    if (cleanAadhaar && cleanAadhaar.length !== 12) {
      toast({
        title: "Invalid Aadhaar Number",
        description: "Aadhaar Card number must be exactly 12 digits.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    if (cleanAadhaar) formData.append("aadhaarNumber", cleanAadhaar);
    if (aadhaarFile) formData.append("document", aadhaarFile);

    setUploadingAadhaar(true);
    try {
      const res = await api.post(
        "/public/voter-portal/verification/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (res.data?.success) {
        toast({ title: "Verified! 🎉", description: res.data.message });
        setVerificationInfo(res.data.data);
        setAadhaarModalOpen(false);
        setAadhaarNumInput("");
        setAadhaarFile(null);
        if (voter) {
          setVoter({ ...voter, isIdentityVerified: true });
        }
      }
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description:
          err.response?.data?.message || "Failed to upload Aadhaar document.",
        variant: "destructive",
      });
    } finally {
      setUploadingAadhaar(false);
    }
  };

  // 9. Save Profile Details
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAadhaarVerified) {
      toast({
        title: "Identity Verification Required 🔒",
        description:
          "Please upload your Aadhaar Card verification document first to unlock updating profile details.",
        variant: "destructive",
      });
      setAadhaarModalOpen(true);
      return;
    }

    setSavingProfile(true);
    try {
      const res = await api.put(
        "/public/voter-portal/profile",
        {
          name: editName,
          relativeName: editRelativeName,
          relationType: editRelationType,
          gender: editGender,
          age: editAge ? parseInt(editAge, 10) : null,
          houseNo: editHouseNo,
          address: editAddress,
          locality: editLocality,
          phone: editPhone,
          bloodGroup: editBloodGroup === "NONE" ? null : editBloodGroup || null,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (res.data?.success) {
        setVoter(res.data.data);
        toast({
          title: "Profile Updated",
          description: "Your voter details have been updated successfully.",
        });
        setEditProfileModalOpen(false);
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // 10. Handle Photo Upload
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("photo", file);

    setUploadingPhoto(true);
    try {
      const res = await api.post(
        "/public/voter-portal/profile/photo",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (res.data?.success) {
        setVoter((prev: any) => ({
          ...prev,
          photoUrl: res.data.data.photoUrl,
        }));
        toast({
          title: "Photo Updated",
          description: "Profile photo uploaded successfully.",
        });
      }
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description: err.response?.data?.message || "Failed to upload photo",
        variant: "destructive",
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const [uploadingPortalMemberPhoto, setUploadingPortalMemberPhoto] =
    useState(false);

  const handlePortalMemberPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("photo", file);

    setUploadingPortalMemberPhoto(true);
    try {
      const res = await api.post(
        "/public/voter-portal/upload-photo",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      if (res.data?.success) {
        setPortalMemberForm((prev: any) => ({
          ...prev,
          photoUrl: res.data.data.photoUrl,
        }));
        toast({
          title: "Photo Uploaded",
          description: "Family member photo uploaded successfully.",
        });
      }
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description: err.response?.data?.message || "Failed to upload photo",
        variant: "destructive",
      });
    } finally {
      setUploadingPortalMemberPhoto(false);
    }
  };

  const orgName = settings?.org_name || "Constituency Management Platform";
  const repName = settings?.representative_name || "Shri Representative";

  // ══════════════════════════════════════════════════════════════
  // RENDER: Loading Profile View
  // ══════════════════════════════════════════════════════════════
  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-[#f4f7f6] dark:bg-slate-950 flex flex-col items-center justify-center text-slate-900 dark:text-white relative overflow-hidden font-sans">
        <InteractiveMeshBackground />
        <div className="relative z-10 flex flex-col items-center p-8 rounded-3xl bg-white/80 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 backdrop-blur-xl shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-[#13538A] animate-pulse flex items-center justify-center shadow-lg shadow-[#13538A]/30 mb-4">
            <UserCheck className="w-8 h-8 text-white animate-bounce" />
          </div>
          <h3 className="text-xl font-extrabold tracking-tight">
            Voter Verification Portal
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-[#13538A]" />{" "}
            Connecting to electoral records...
          </p>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // RENDER: Unauthenticated Login Screen (Matches Main Login Page Layout & Branding)
  // ══════════════════════════════════════════════════════════════
  if (!token || !voter) {
    return (
      <div className="min-h-screen lg:h-screen w-full flex flex-col items-center justify-center relative overflow-x-hidden overflow-y-auto lg:overflow-hidden font-sans bg-[#f4f7f6] dark:bg-slate-950 px-4 py-3 sm:px-6 sm:py-4 lg:px-8 lg:py-4">
        {/* 3D Interactive Mesh Background Wave */}
        <InteractiveMeshBackground />

        <div className="relative z-10 w-full max-w-6xl my-auto flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8 xl:gap-12 py-1 sm:py-2">
          {/* ─── LEFT PANEL (Branding & Feature Highlights) ─── */}
          <div className="w-full lg:w-1/2 flex flex-col justify-center space-y-4 lg:space-y-5 text-left lg:pl-2">
            <div className="space-y-2.5">
              {/* Workspace Badge */}
              <div className="inline-flex items-center px-3 py-0.5 rounded-full bg-[#13538A]/10 dark:bg-[#13538A]/20 border border-[#13538A]/20 text-[#13538A] dark:text-[#38bdf8] text-[11px] font-bold tracking-wider uppercase">
                {settings?.org_short_name || "CONSTITUENCY WORKSPACE"}
              </div>

              {/* Logo & Headline */}
              <div className="flex items-center gap-3">
                {settings.brand_logo_url ? (
                  <div className="h-9 sm:h-11 max-w-[170px] flex items-center justify-center">
                    <img
                      src={getImageUrl(settings.brand_logo_url)}
                      alt="Logo"
                      className="h-full w-auto object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <div className="bg-[#13538A] p-1.5 rounded-xl text-white shadow-md shadow-[#13538A]/20">
                      <Shield className="h-5 w-5 sm:h-5.5 sm:w-5.5" />
                    </div>
                    <span className="text-lg sm:text-xl font-extrabold text-[#13538A] dark:text-white uppercase tracking-tight">
                      {orgName}
                    </span>
                  </div>
                )}
              </div>

              <p className="text-[10px] tracking-widest text-[#5D28A8] dark:text-purple-400 font-extrabold uppercase">
                CITIZEN VOTER VERIFICATION PORTAL
              </p>
            </div>

            {/* Heading */}
            <div className="space-y-1.5">
              <h1 className="font-['Ubuntu',sans-serif] text-2xl sm:text-3xl lg:text-[38px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Voter Verification
              </h1>
              <p className="font-['Ubuntu',sans-serif] text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal leading-relaxed">
                Log in with your{" "}
                <span className="font-bold text-[#13538A] dark:text-[#38bdf8]">
                  Application Number
                </span>{" "}
                or{" "}
                <span className="font-bold text-[#13538A] dark:text-[#38bdf8]">
                  Mobile Number
                </span>{" "}
                to verify, inspect, and update your official constituency voter
                details.
              </p>
            </div>

            {/* 3 Feature Highlight Cards with Glassmorphism */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {/* Card 1 */}
              <div className="bg-white/15 dark:bg-slate-900/20 backdrop-blur-md border border-white/40 dark:border-slate-800/30 rounded-xl p-3 sm:p-3.5 hover:bg-white/30 dark:hover:bg-slate-900/35 hover:scale-[1.02] transition-all duration-300 shadow-sm">
                <div className="p-1.5 rounded-lg bg-blue-50/80 dark:bg-blue-950/50 text-[#13538A] dark:text-blue-400 w-fit mb-2">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-0.5">
                  Official Record
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  Direct sync with official constituency voter records.
                </p>
              </div>

              {/* Card 2 */}
              <div className="bg-white/15 dark:bg-slate-900/20 backdrop-blur-md border border-white/40 dark:border-slate-800/30 rounded-xl p-3 sm:p-3.5 hover:bg-white/30 dark:hover:bg-slate-900/35 hover:scale-[1.02] transition-all duration-300 shadow-sm">
                <div className="p-1.5 rounded-lg bg-amber-50/80 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 w-fit mb-2">
                  <Zap className="h-4 w-4" />
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-0.5">
                  EPIC Search
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  Search by EPIC (Voter ID) to find Application Number
                  instantly.
                </p>
              </div>

              {/* Card 3 */}
              <div className="bg-white/15 dark:bg-slate-900/20 backdrop-blur-md border border-white/40 dark:border-slate-800/30 rounded-xl p-3 sm:p-3.5 hover:bg-white/30 dark:hover:bg-slate-900/35 hover:scale-[1.02] transition-all duration-300 shadow-sm">
                <div className="p-1.5 rounded-lg bg-purple-50/80 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 w-fit mb-2">
                  <UserCheck className="h-4 w-4" />
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-0.5">
                  Multi-Profile
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  Single mobile login to manage profiles across constituencies.
                </p>
              </div>
            </div>
          </div>

          {/* ─── RIGHT PANEL (Pixel-Perfect Sign In Card) ─── */}
          <div className="w-full lg:w-[420px] xl:w-[440px] shrink-0">
            <Card className="border-0 shadow-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl sm:rounded-[24px] p-5 sm:p-6 relative">
              <CardHeader className="p-0 mb-3 sm:mb-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <CardTitle className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Voter Login
                  </CardTitle>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href="/docs/voter-manual.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View Voter User Manual"
                      className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#13538A]/40 hover:text-[#13538A] dark:hover:text-[#38bdf8] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Manual</span>
                    </a>
                    <a
                      href="/docs/Voter-Portal-User-Manual.pdf"
                      download="Voter-Portal-User-Manual.pdf"
                      title="Download Voter User Manual (PDF)"
                      className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#13538A]/40 hover:text-[#13538A] dark:hover:text-[#38bdf8] hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-[#13538A]/30 text-[#13538A] dark:text-[#38bdf8] hover:bg-[#13538A]/10 text-xs font-bold gap-1 rounded-lg shrink-0 h-8 px-2.5"
                      onClick={() => {
                        setSearchEpicNumber("");
                        setFoundApplications([]);
                        setEpicModalOpen(true);
                      }}
                    >
                      <Search className="h-3 w-3" />
                      <span>Find App No.</span>
                    </Button>
                  </div>
                </div>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                  Access your official constituency voter verification portal.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 space-y-3 sm:space-y-3.5">
                <Tabs defaultValue="application" className="w-full">
                  {/* Styled Dual-Tab Switcher */}
                  <TabsList className="grid grid-cols-2 h-auto w-full bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800 rounded-xl mb-3.5 gap-1 items-center">
                    <TabsTrigger
                      value="application"
                      className="rounded-lg py-1.5 px-2.5 text-xs font-bold transition-all data-[state=active]:bg-[#13538A] data-[state=active]:text-white data-[state=active]:shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Application No.</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="mobile"
                      className="rounded-lg py-1.5 px-2.5 text-xs font-bold transition-all data-[state=active]:bg-[#13538A] data-[state=active]:text-white data-[state=active]:shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile No.</span>
                    </TabsTrigger>
                  </TabsList>

                  {/* ─── TAB 1: Application Number Login ─── */}
                  <TabsContent value="application" className="space-y-3 mt-0">
                    <form
                      onSubmit={handleApplicationLogin}
                      className="space-y-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between h-4">
                          <Label
                            htmlFor="appNumber"
                            className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                          >
                            Application Number
                          </Label>
                          <span className="text-[10px] text-[#13538A] dark:text-[#38bdf8] font-mono font-bold">
                            e.g. APP-2026-000001
                          </span>
                        </div>
                        <div className="relative">
                          <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <Input
                            id="appNumber"
                            placeholder="APP-2026-XXXXXX"
                            value={appNumberInput}
                            onChange={(e) => setAppNumberInput(e.target.value)}
                            className="h-10 pl-9 pr-3.5 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:border-[#13538A] focus:ring-4 focus:ring-[#13538A]/10 transition-all font-mono font-semibold text-xs sm:text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between h-4">
                          <Label
                            htmlFor="appPassword"
                            className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                          >
                            Password
                          </Label>
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="text-slate-400 italic hidden sm:inline">
                              Default: App No.
                            </span>
                            <button
                              type="button"
                              className="font-bold text-[#13538A] dark:text-[#38bdf8] hover:underline"
                              onClick={() => {
                                setForgotMobile("");
                                setForgotStep("MOBILE");
                                setForgotModalOpen(true);
                              }}
                            >
                              Forgot password?
                            </button>
                          </div>
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <Input
                            id="appPassword"
                            type={showAppPassword ? "text" : "password"}
                            placeholder="Enter password"
                            value={appPasswordInput}
                            onChange={(e) =>
                              setAppPasswordInput(e.target.value)
                            }
                            className="h-10 pl-9 pr-9 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:border-[#13538A] focus:ring-4 focus:ring-[#13538A]/10 transition-all font-medium text-xs sm:text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => setShowAppPassword(!showAppPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                            tabIndex={-1}
                          >
                            {showAppPassword ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={loggingInApp}
                        className="w-full h-10 sm:h-10.5 rounded-xl bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold text-xs sm:text-sm shadow-md shadow-[#13538A]/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-1 cursor-pointer"
                      >
                        {loggingInApp ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <UserCheck className="h-3.5 w-3.5" />
                        )}
                        <span>Log In with Application No.</span>
                      </Button>
                    </form>
                  </TabsContent>

                  {/* ─── TAB 2: Mobile Number Login ─── */}
                  <TabsContent value="mobile" className="space-y-3 mt-0">
                    <form onSubmit={handleMobileLogin} className="space-y-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between h-4">
                          <Label
                            htmlFor="mobileNumber"
                            className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                          >
                            Registered Mobile Number
                          </Label>
                          <span className="text-[10px] text-slate-400 font-medium">
                            10-digit number
                          </span>
                        </div>
                        <div className="relative">
                          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <Input
                            id="mobileNumber"
                            placeholder="Enter 10-digit mobile number"
                            value={mobileNumberInput}
                            onChange={(e) =>
                              setMobileNumberInput(e.target.value)
                            }
                            className="h-10 pl-9 pr-3.5 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:border-[#13538A] focus:ring-4 focus:ring-[#13538A]/10 transition-all font-medium text-xs sm:text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between h-4">
                          <Label
                            htmlFor="mobilePassword"
                            className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                          >
                            Password
                          </Label>
                          <button
                            type="button"
                            className="text-[11px] font-bold text-[#13538A] dark:text-[#38bdf8] hover:underline"
                            onClick={() => {
                              setForgotMobile(mobileNumberInput);
                              setForgotStep("MOBILE");
                              setForgotModalOpen(true);
                            }}
                          >
                            Forgot password?
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <Input
                            id="mobilePassword"
                            type={showMobilePassword ? "text" : "password"}
                            placeholder="Enter password"
                            value={mobilePasswordInput}
                            onChange={(e) =>
                              setMobilePasswordInput(e.target.value)
                            }
                            className="h-10 pl-9 pr-9 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:border-[#13538A] focus:ring-4 focus:ring-[#13538A]/10 transition-all font-medium text-xs sm:text-sm"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowMobilePassword(!showMobilePassword)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                            tabIndex={-1}
                          >
                            {showMobilePassword ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={loggingInMobile}
                        className="w-full h-10 sm:h-10.5 rounded-xl bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold text-xs sm:text-sm shadow-md shadow-[#13538A]/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-1 cursor-pointer"
                      >
                        {loggingInMobile ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Phone className="h-3.5 w-3.5" />
                        )}
                        <span>Log In with Mobile No.</span>
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>

                {/* Reach Support WhatsApp / Phone */}
                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-center space-y-2">
                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    Trouble signing in? Reach us directly:
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                    <a
                      href="https://wa.me/918699792040"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#00c278] hover:bg-[#00b06d] text-white font-bold text-xs shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <svg
                        className="h-3.5 w-3.5 fill-current shrink-0"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.454 5.709 1.455h.008c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                      <span>WhatsApp us</span>
                    </a>
                    <a
                      href="tel:+919870443528"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white font-bold text-xs shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <Phone className="h-3.5 w-3.5 text-slate-800 dark:text-white shrink-0" />
                      <span>+91 9870443528</span>
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Copyright notice below card */}
            <p className="text-[11px] text-center text-slate-400 dark:text-slate-500 mt-2 sm:mt-2.5 font-medium">
              © {new Date().getFullYear()}{" "}
              {settings.brand_footer_text || "Vibrantick Infotech Solutions"} | All rights reserved.
            </p>
          </div>
        </div>

        {/* ─── EPIC Search Modal ─── */}
        <Dialog open={epicModalOpen} onOpenChange={setEpicModalOpen}>
          <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-md rounded-3xl shadow-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2.5 text-xl font-extrabold text-slate-900 dark:text-white">
                <div className="p-2.5 rounded-xl bg-[#13538A]/10 text-[#13538A] dark:text-[#38bdf8]">
                  <Search className="w-5 h-5" />
                </div>
                <span>Search Application Number</span>
              </DialogTitle>
              <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                Enter your EPIC (Voter ID Card) number to locate your
                constituency application details.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSearchEpic} className="space-y-4 py-2">
              <div className="space-y-2">
                <Label
                  htmlFor="searchEpic"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  EPIC (Voter ID) Number
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="searchEpic"
                    placeholder="e.g. ABC1234567"
                    value={searchEpicNumber}
                    onChange={(e) =>
                      setSearchEpicNumber(e.target.value.toUpperCase())
                    }
                    className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-mono uppercase rounded-xl h-12 tracking-wider"
                  />
                  <Button
                    type="submit"
                    disabled={searchingEpic}
                    className="bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold h-12 px-5 rounded-xl"
                  >
                    {searchingEpic ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Search"
                    )}
                  </Button>
                </div>
              </div>
            </form>

            {foundApplications.length > 0 && (
              <div className="mt-4 space-y-3 max-h-64 overflow-y-auto pr-1">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                  Found {foundApplications.length} Application(s):
                </div>
                {foundApplications.map((app, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-[#13538A]/30 space-y-2.5 animate-in fade-in"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#13538A] dark:text-[#38bdf8]">
                        {app.constituencyName}
                      </span>
                      <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 font-mono text-xs px-2.5 py-0.5 rounded-lg">
                        {app.applicationNumber}
                      </Badge>
                    </div>
                    <div className="text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs">
                        Voter Name:{" "}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {app.name}
                      </span>
                    </div>
                    {app.wardName && (
                      <div className="text-xs text-slate-500">
                        {app.wardName}
                      </div>
                    )}
                    <Button
                      className="w-full mt-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-90 text-white font-bold text-xs h-10 rounded-xl shadow-md"
                      onClick={() => {
                        setAppNumberInput(app.applicationNumber);
                        setAppPasswordInput(app.applicationNumber);
                        setEpicModalOpen(false);
                        toast({
                          title: "Application Number Selected",
                          description: `Populated ${app.applicationNumber} for ${app.name}. Click Log In!`,
                        });
                      }}
                    >
                      <span>Use Application No. ({app.applicationNumber})</span>
                      <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* ─── Multi-Constituency Profile Selection Modal ─── */}
        <Dialog
          open={profileSelectionModalOpen}
          onOpenChange={setProfileSelectionModalOpen}
        >
          <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-lg rounded-3xl shadow-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2.5 text-xl font-extrabold text-slate-900 dark:text-white">
                <div className="p-2.5 rounded-xl bg-[#13538A]/10 text-[#13538A] dark:text-[#38bdf8]">
                  <Building2 className="w-5 h-5" />
                </div>
                <span>Select Constituency Profile</span>
              </DialogTitle>
              <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                Your mobile number is registered in multiple constituencies.
                Please choose which profile to open:
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-3 max-h-80 overflow-y-auto">
              {availableProfiles.map((prof) => (
                <div
                  key={prof.membershipId}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-[#13538A] transition-all flex items-center justify-between cursor-pointer group hover:bg-blue-50/50 dark:hover:bg-slate-900"
                  onClick={() => handleSelectProfile(prof.membershipId)}
                >
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white group-hover:text-[#13538A] dark:group-hover:text-[#38bdf8] transition-colors flex items-center gap-2">
                      {prof.constituencyName || prof.tenantName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Voter:{" "}
                      <span className="text-slate-900 dark:text-slate-200 font-semibold">
                        {prof.voterName}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      App No: {prof.applicationNumber}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    disabled={selectingProfile}
                    className="bg-[#13538A] hover:bg-[#13538A]/90 text-white rounded-xl font-bold"
                  >
                    <span>Select</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>

        {/* ─── Forgot Password OTP Modal ─── */}
        <Dialog open={forgotModalOpen} onOpenChange={setForgotModalOpen}>
          <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-md rounded-3xl shadow-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2.5 text-xl font-extrabold text-slate-900 dark:text-white">
                <div className="p-2.5 rounded-xl bg-[#13538A]/10 text-[#13538A] dark:text-[#38bdf8]">
                  <KeyRound className="w-5 h-5" />
                </div>
                <span>Reset Password</span>
              </DialogTitle>
              <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                Verify your registered mobile number to reset your voter portal
                password.
              </DialogDescription>
            </DialogHeader>

            {forgotStep === "MOBILE" ? (
              <form onSubmit={handleSendForgotOtp} className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="forgotMob"
                    className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    Mobile Number
                  </Label>
                  <Input
                    id="forgotMob"
                    placeholder="Enter registered 10-digit mobile"
                    value={forgotMobile}
                    onChange={(e) => setForgotMobile(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={sendingOtp}
                  className="w-full bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold h-12 rounded-xl shadow-lg"
                >
                  {sendingOtp ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Send Reset OTP Code
                </Button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="otpInput"
                    className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    6-Digit OTP Code
                  </Label>
                  <Input
                    id="otpInput"
                    placeholder="123456"
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white tracking-widest text-center text-xl font-mono h-12 rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="newPassInput"
                    className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    New Secure Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="newPassInput"
                      type={showForgotNewPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12 pr-11"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowForgotNewPassword(!showForgotNewPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                      tabIndex={-1}
                    >
                      {showForgotNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={resettingPassword}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-12 rounded-xl shadow-lg"
                >
                  {resettingPassword ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Verify OTP & Reset Password
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // RENDER: Authenticated Voter Profile Verification Dashboard
  // ══════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-[#f4f7f6] dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col font-sans relative">
      <InteractiveMeshBackground />

      {/* ─── Top Header Navigation ─── */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl px-6 py-4 sticky top-0 z-30 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-3.5">
          {voter.tenant?.logoUrl || settings?.brand_logo_url ? (
            <img
              src={getImageUrl(
                voter.tenant?.logoUrl || settings.brand_logo_url,
              )}
              alt="Logo"
              className="h-10 w-auto max-w-[150px] object-contain"
            />
          ) : (
            <div className="w-10 h-10 rounded-2xl bg-[#13538A] flex items-center justify-center font-extrabold text-white shadow-md">
              MP
            </div>
          )}
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              {voter.tenant?.constituencyName || voter.tenant?.name || orgName}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Application No:{" "}
              <span className="font-mono text-[#13538A] dark:text-[#38bdf8] font-bold">
                {voter.applicationNumber}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Link href="/helpline">
            <Button
              variant="outline"
              size="sm"
              className="border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 gap-1.5 rounded-xl font-bold text-xs"
            >
              <PhoneCall className="w-3.5 h-3.5 animate-pulse" />
              <span>Helplines</span>
            </Button>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setChangePasswordModalOpen(true)}
            className="border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 text-slate-700 dark:text-slate-300 gap-1.5 rounded-xl font-bold text-xs"
          >
            <Lock className="w-3.5 h-3.5 text-[#13538A] dark:text-[#38bdf8]" />
            <span>Change Password</span>
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleLogout}
            className="gap-1.5 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </Button>
        </div>
      </header>

      {/* ─── Main Voter Dashboard: Sidebar + Focused Section Layout ─── */}
      <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 flex flex-col lg:flex-row gap-6 my-2">
        {/* Left Sticky Sidebar (Desktop) */}
        <aside className="lg:w-72 xl:w-80 shrink-0 space-y-4">
          {/* Constituent Mini Profile Card */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center gap-3">
              <div className="relative group shrink-0">
                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center">
                  {voter.photoUrl ? (
                    <img
                      src={getImageUrl(voter.photoUrl)}
                      alt={voter.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-slate-400" />
                  )}
                  {uploadingPhoto && (
                    <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin text-white" />
                    </div>
                  )}
                </div>
                <label
                  htmlFor="sidebarPhotoUploadInput"
                  className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-600 hover:bg-blue-700 text-white rounded-md flex items-center justify-center cursor-pointer shadow-xs"
                  title="Upload Photo"
                >
                  <Camera className="w-3 h-3" />
                  <input
                    id="sidebarPhotoUploadInput"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="min-w-0 flex-1">
                <h3
                  className="font-bold text-sm text-slate-900 dark:text-white truncate"
                  title={voter.name}
                >
                  {voter.name}
                </h3>
                <p className="text-[11px] font-mono font-medium text-blue-600 dark:text-blue-400 truncate">
                  {voter.voterIdNumber}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  Ward #{voter.ward?.wardNumber || "N/A"} -{" "}
                  {voter.ward?.name || "Constituency"}
                </p>
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[10.5px] uppercase font-semibold text-slate-400">
                Citizen Status
              </span>
              {isAadhaarVerified ? (
                <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 text-[10px] font-medium">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Verified Citizen
                </Badge>
              ) : (
                <Badge
                  onClick={() => setActiveSection("verification")}
                  className="bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400 border-amber-200 dark:border-amber-800 text-[10px] font-medium cursor-pointer hover:bg-amber-100"
                >
                  <Lock className="w-3 h-3 mr-1" /> Pending Aadhaar
                </Badge>
              )}
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id as any)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left font-medium transition-colors text-xs cursor-pointer ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4.5 h-4.5 shrink-0 ${isActive ? "text-white" : "text-slate-500 dark:text-slate-400"}`}
                    />
                    <div className="min-w-0">
                      <p className="truncate leading-tight font-semibold">
                        {item.label}
                      </p>
                      <p
                        className={`text-[10px] truncate mt-0.5 ${isActive ? "text-blue-100" : "text-slate-400"}`}
                      >
                        {item.sublabel}
                      </p>
                    </div>
                  </div>
                  {item.badge && (
                    <Badge
                      variant="outline"
                      className={`text-[10px] px-2 py-0.5 font-semibold shrink-0 ml-2 border ${
                        isActive
                          ? "bg-white/20 text-white border-white/30"
                          : item.badgeColor
                      }`}
                    >
                      {item.badge}
                    </Badge>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Representative Office Widget (Bottom Sidebar) */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3 shadow-xs border border-slate-800 hidden lg:block">
            <div className="flex items-center gap-3">
              {voter.tenant?.representativePhoto ? (
                <img
                  src={getImageUrl(voter.tenant.representativePhoto)}
                  alt="Representative"
                  className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <Landmark className="w-5 h-5 text-slate-400" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                  Representative Office
                </p>
                <p className="font-bold text-xs truncate">
                  {voter.tenant?.representativeName || "MLA / MP Office"}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {voter.tenant?.constituencyName}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Need assistance?</span>
              <button
                type="button"
                onClick={() => setActiveSection("helplines")}
                className="font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>Helplines</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Horizontal Section Tabs (Quick Jump on small screens) */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-[#13538A] text-white shadow-md shadow-blue-900/20"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded-full font-extrabold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Main Content Area */}
        <main className="flex-1 min-w-0 space-y-6">
          {/* ══════════════════════════════════════════════════════════ */}
          {/* SECTION 1: OVERVIEW DASHBOARD */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeSection === "overview" && (
            <div className="space-y-6">
              {/* Welcome Constituent Hero Banner */}
              <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-blue-900 via-[#13538A] to-slate-900 text-white shadow-2xl relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <Badge className="bg-white/20 text-white border-white/30 text-xs font-bold px-3 py-1">
                      Constituency Citizen Portal •{" "}
                      {voter.tenant?.constituencyName || "Constituency"}
                    </Badge>
                    <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                      Welcome back, {voter.name}!
                    </h2>
                    <p className="text-xs md:text-sm text-blue-100 max-w-xl leading-relaxed">
                      Manage your voter profile, file civic grievances directly
                      with{" "}
                      {voter.tenant?.representativeName ||
                        "your representative"}
                      , explore welfare schemes, and access 24x7 emergency
                      helplines.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                    <Button
                      type="button"
                      onClick={() => {
                        setActiveSection("grievances");
                        setActiveGrievanceTab("submit");
                      }}
                      className="bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-2xl h-11 px-5 shadow-lg shadow-amber-500/25 gap-2 cursor-pointer"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      <span>File Grievance</span>
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setActiveSection("schemes")}
                      className="bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl h-11 px-5 border border-white/20 gap-2 cursor-pointer"
                    >
                      <Landmark className="w-4 h-4" />
                      <span>Welfare Schemes</span>
                    </Button>
                  </div>
                </div>
              </div>

              {/* 4 Stat Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* 1. Identity Verification */}
                <div
                  onClick={() => setActiveSection("verification")}
                  className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Aadhaar Status
                  </p>
                  <p className="text-sm md:text-base font-black text-slate-900 dark:text-white mt-1">
                    {isAadhaarVerified ? "Verified Citizen" : "Needs Action"}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {isAadhaarVerified
                      ? "Profile unlocked"
                      : "Tap to verify identity"}
                  </p>
                </div>

                {/* 2. Civic Grievances */}
                <div
                  onClick={() => setActiveSection("grievances")}
                  className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Grievances
                  </p>
                  <p className="text-sm md:text-base font-black text-slate-900 dark:text-white mt-1">
                    {grievanceStats.total} Registered
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {grievanceStats.open} Open • {grievanceStats.resolved}{" "}
                    Resolved
                  </p>
                </div>

                {/* 3. Welfare Schemes */}
                <div
                  onClick={() => setActiveSection("schemes")}
                  className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Welfare Schemes
                  </p>
                  <p className="text-sm md:text-base font-black text-slate-900 dark:text-white mt-1">
                    {schemes.length} Available
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {myApplications.length} Applications filed
                  </p>
                </div>

                {/* 4. Family Members */}
                <div
                  onClick={() => setActiveSection("family")}
                  className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
                      <Users className="w-5 h-5" />
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Household
                  </p>
                  <p className="text-sm md:text-base font-black text-slate-900 dark:text-white mt-1">
                    {familyMembers.length} Members
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Manage family records
                  </p>
                </div>
              </div>

              {/* Quick Action Launchpad */}
              <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    Quick Citizen Services
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Jump directly to constituency features and applications
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveSection("profile")}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 text-center transition-all flex flex-col items-center gap-2 group cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-[#13538A] dark:text-[#38bdf8] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        My Profile
                      </p>
                      <p className="text-[10px] text-slate-400">View Details</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection("verification")}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 text-center transition-all flex flex-col items-center gap-2 group cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Aadhaar
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {isAadhaarVerified ? "Verified" : "Upload Proof"}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection("grievances");
                      setActiveGrievanceTab("submit");
                    }}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 text-center transition-all flex flex-col items-center gap-2 group cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Grievance
                      </p>
                      <p className="text-[10px] text-slate-400">Report Issue</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection("schemes")}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 text-center transition-all flex flex-col items-center gap-2 group cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Schemes
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Explore Benefits
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection("family")}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 text-center transition-all flex flex-col items-center gap-2 group cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Family
                      </p>
                      <p className="text-[10px] text-slate-400">Add Member</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection("helplines")}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 text-center transition-all flex flex-col items-center gap-2 group cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <PhoneCall className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Helplines
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Emergency 24x7
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Snapshot Grid: Recent Grievances & Emergency Contacts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Recent Grievance Activity */}
                <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                        Recent Grievances
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSection("grievances");
                        setActiveGrievanceTab("my_list");
                      }}
                      className="text-xs font-bold text-[#13538A] dark:text-[#38bdf8] hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>View All</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {portalGrievances.length === 0 ? (
                    <div className="text-center py-6 border border-dashed rounded-2xl bg-slate-50/50 dark:bg-slate-950/40 p-4">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No grievances submitted yet.
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          setActiveSection("grievances");
                          setActiveGrievanceTab("submit");
                        }}
                        className="bg-[#13538A] text-white text-xs font-bold rounded-xl mt-2 h-8 px-3 cursor-pointer"
                      >
                        Report an Issue
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {portalGrievances.slice(0, 2).map((grv) => (
                        <div
                          key={grv.id}
                          onClick={() => handleViewGrievanceDetail(grv)}
                          className="p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 hover:border-[#13538A] transition-all cursor-pointer flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-black text-slate-900 dark:text-white">
                                {grv.ticketNumber}
                              </span>
                              <Badge
                                variant="outline"
                                className="text-[10px] font-bold"
                              >
                                {grv.category}
                              </Badge>
                            </div>
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate mt-1">
                              {grv.subject}
                            </p>
                          </div>
                          <Badge className="text-[10px] font-extrabold uppercase px-2 py-0.5 shrink-0">
                            {grv.status?.replace("_", " ")}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Emergency Contacts Preview */}
                <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PhoneCall className="w-4 h-4 text-red-500 animate-pulse" />
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                        Emergency Helplines
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection("helplines")}
                      className="text-xs font-bold text-[#13538A] dark:text-[#38bdf8] hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Directory</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      href="tel:112"
                      className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 hover:bg-red-100 flex items-center justify-between text-xs transition-colors"
                    >
                      <div>
                        <p className="font-bold text-red-900 dark:text-red-200">
                          National Emergency
                        </p>
                        <p className="text-[11px] text-red-700 dark:text-red-400 font-mono font-black">
                          Dial 112
                        </p>
                      </div>
                      <PhoneCall className="w-4 h-4 text-red-600" />
                    </a>
                    <a
                      href="tel:108"
                      className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 flex items-center justify-between text-xs transition-colors"
                    >
                      <div>
                        <p className="font-bold text-blue-900 dark:text-blue-200">
                          Ambulance Service
                        </p>
                        <p className="text-[11px] text-blue-700 dark:text-blue-400 font-mono font-black">
                          Dial 108
                        </p>
                      </div>
                      <PhoneCall className="w-4 h-4 text-[#13538A]" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* SECTION 2: MY PROFILE & VOTER ID */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeSection === "profile" && (
            <div className="space-y-6">
              {/* Verification Status Card */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-center space-x-5">
                  {/* Avatar Frame with Upload Trigger */}
                  <div className="relative group">
                    <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-950 border-2 border-[#13538A]/40 overflow-hidden flex items-center justify-center relative shadow-md">
                      {voter.photoUrl ? (
                        <img
                          src={getImageUrl(voter.photoUrl)}
                          alt={voter.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-10 h-10 text-slate-400" />
                      )}
                      {uploadingPhoto && (
                        <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center">
                          <Loader2 className="w-6 h-6 animate-spin text-white" />
                        </div>
                      )}
                    </div>
                    <label
                      htmlFor="photoUploadInput"
                      className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#13538A] hover:bg-[#13538A]/90 text-white rounded-lg flex items-center justify-center cursor-pointer shadow-lg transition-transform hover:scale-110"
                      title="Upload Profile Photo"
                    >
                      <Camera className="w-4 h-4" />
                      <input
                        id="photoUploadInput"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        {voter.name}
                      </h2>
                      <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 gap-1 px-3 py-1 rounded-full text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Official
                        Verified Record
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      EPIC ID:{" "}
                      <span className="font-mono text-[#13538A] dark:text-[#38bdf8] font-bold tracking-wider">
                        {voter.voterIdNumber}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Ward #{voter.ward?.wardNumber || "N/A"} -{" "}
                      {voter.ward?.name || "N/A"}
                    </p>
                  </div>
                </div>

                {isAadhaarVerified ? (
                  <Button
                    onClick={openEditProfileModal}
                    className="bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold gap-2 shadow-lg shadow-[#13538A]/25 rounded-2xl px-5 h-11"
                  >
                    <Edit2 className="w-4 h-4" /> Edit Profile Details
                  </Button>
                ) : (
                  <Button
                    onClick={() => {
                      setActiveSection("verification");
                      setAadhaarModalOpen(true);
                    }}
                    className="bg-amber-600 hover:bg-amber-500 text-white font-bold gap-2 shadow-lg shadow-amber-600/25 rounded-2xl px-5 h-11"
                  >
                    <Lock className="w-4 h-4" /> Verify Aadhaar to Edit
                  </Button>
                )}
              </div>

              {/* Profile Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Card 1: Personal & Family Information */}
                <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-xl rounded-3xl overflow-hidden">
                  <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 py-4 px-6 bg-slate-50/50 dark:bg-slate-950/40">
                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <User className="w-4 h-4 text-[#13538A] dark:text-[#38bdf8]" />{" "}
                      Personal & Family Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-3.5">
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800/60 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        Full Name
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {voter.name}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800/60 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        Relative / Guardian
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {voter.relativeName || "Not specified"}{" "}
                        {voter.relationType
                          ? `(${voter.relationType === "F" ? "Father" : voter.relationType === "H" ? "Husband" : "Mother"})`
                          : ""}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800/60 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        Gender
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {voter.gender}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800/60 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        Age
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {voter.age ? `${voter.age} Years` : "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800/60 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        Blood Group
                      </span>
                      <span className="font-bold text-[#13538A] dark:text-[#38bdf8]">
                        {voter.bloodGroup || "Not specified"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        Mobile Number
                      </span>
                      <span className="font-bold text-[#13538A] dark:text-[#38bdf8] font-mono">
                        {voter.phone || "Not linked"}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Card 2: Electoral & Location Details */}
                <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-xl rounded-3xl overflow-hidden">
                  <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 py-4 px-6 bg-slate-50/50 dark:bg-slate-950/40">
                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#13538A] dark:text-[#38bdf8]" />{" "}
                      Electoral & Location Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-3.5">
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800/60 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        House Number
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {voter.houseNo || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800/60 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        Address
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white text-right max-w-xs">
                        {voter.address || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800/60 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        Locality / Area
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {voter.locality || voter.wardArea?.name || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800/60 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        Booth Number
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {voter.boothNo ? `Booth #${voter.boothNo}` : "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                        Section Number
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {voter.sectionNo
                          ? `Section #${voter.sectionNo}`
                          : "N/A"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* SECTION 3: AADHAAR IDENTITY VERIFICATION */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeSection === "verification" && (
            <div className="space-y-6">
              {/* ─── Aadhaar Identity Verification Banner Card ─── */}
              {isAadhaarVerified ? (
                <Card className="bg-gradient-to-r from-emerald-900/10 via-emerald-500/5 to-teal-900/10 border-emerald-500/30 text-slate-900 dark:text-white shadow-xl rounded-3xl overflow-hidden mb-6">
                  <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                        <ShieldCheck className="w-8 h-8" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                            Aadhaar Identity Verified
                          </h3>
                          <Badge className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            VERIFIED
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 flex items-center gap-2">
                          {verificationInfo?.aadhaarNumber ? (
                            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                              Aadhaar: {verificationInfo.aadhaarNumber}
                            </span>
                          ) : (
                            <span>Aadhaar Verification Document Uploaded</span>
                          )}
                          {verificationInfo?.documentUrl && (
                            <a
                              href={getImageUrl(verificationInfo.documentUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-bold text-[#13538A] dark:text-[#38bdf8] underline hover:opacity-80 flex items-center gap-1"
                            >
                              <FileText className="w-3.5 h-3.5" /> View Uploaded
                              Document
                            </a>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="text-emerald-600 dark:text-emerald-400 border-emerald-500/40 text-xs font-semibold px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50"
                      >
                        🔓 Profile Editing Unlocked
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="bg-gradient-to-r from-amber-500/10 via-rose-500/5 to-amber-500/10 border-amber-500/40 text-slate-900 dark:text-white shadow-xl rounded-3xl overflow-hidden mb-6">
                  <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                        <Lock className="w-8 h-8" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                            Aadhaar Verification Required
                          </h3>
                          <Badge className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            LOCKED
                          </Badge>
                        </div>
                        <p className="text-xs text-amber-700 dark:text-amber-300 mt-1 max-w-xl font-medium">
                          Profile updates are locked. Please upload your Aadhaar
                          Card verification document image or PDF below to
                          complete verification and unlock editing your profile
                          details.
                        </p>
                      </div>
                    </div>

                    <Button
                      onClick={() => setAadhaarModalOpen(true)}
                      className="bg-amber-600 hover:bg-amber-500 text-white font-bold gap-2 shadow-lg shadow-amber-600/20 rounded-2xl px-5 h-11 shrink-0"
                    >
                      <ShieldCheck className="w-4 h-4" /> Upload Aadhaar Card
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* SECTION 4: FAMILY & HOUSEHOLD */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeSection === "family" && (
            /* Card 3: Family & Household Details */
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-xl rounded-3xl overflow-hidden">
              <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 py-4 px-6 bg-slate-50/50 dark:bg-slate-950/40 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#13538A] dark:text-[#38bdf8]" />
                  <span>Family & Household Details</span>
                </CardTitle>
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingPortalMember(null);
                    setPortalMemberForm(initialPortalMemberForm);
                    setPortalFamilyModalOpen(true);
                  }}
                  className="bg-[#13538A] hover:bg-[#13538A]/90 text-white rounded-xl font-bold text-xs gap-1.5 shadow-md"
                >
                  <Plus className="w-4 h-4" /> Add Family Member
                </Button>
              </CardHeader>

              <CardContent className="p-6 space-y-4">
                {loadingFamily ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-[#13538A]" />
                  </div>
                ) : familyMembers.length === 0 ? (
                  <div className="text-center py-8 border border-dashed rounded-2xl bg-slate-50/50 dark:bg-slate-950/40">
                    <Users className="w-10 h-10 mx-auto text-slate-400 mb-2" />
                    <p className="font-bold text-sm text-slate-800 dark:text-slate-200">
                      No Family Members Added
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                      Keep your family profile up to date by clicking{" "}
                      <strong>"+ Add Family Member"</strong>.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {familyMembers.map((m) => (
                      <div
                        key={m.id}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 relative group"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            {m.photoUrl ? (
                              <img
                                src={getImageUrl(m.photoUrl)}
                                alt={m.name}
                                className="w-10 h-10 rounded-full object-cover border border-[#13538A]/20 shadow-sm"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-[#13538A]/10 text-[#13538A] dark:text-[#38bdf8] font-extrabold flex items-center justify-center text-sm border border-[#13538A]/20">
                                {m.name.substring(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                                {m.name}
                                {m.isEmergencyContact && (
                                  <Badge className="bg-rose-500 text-white text-[9px] px-1.5 py-0">
                                    Emergency
                                  </Badge>
                                )}
                              </h4>
                              <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                <Badge
                                  variant="secondary"
                                  className="text-[10px] uppercase font-bold bg-[#13538A]/10 text-[#13538A] dark:text-[#38bdf8]"
                                >
                                  {m.relationType === "OTHER" &&
                                  m.relationCustom
                                    ? m.relationCustom
                                    : m.relationType}
                                </Badge>
                                <span>•</span>
                                <span>{m.gender}</span>
                                {m.computedAge !== null && (
                                  <>
                                    <span>•</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">
                                      {m.computedAge} yrs
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-slate-400 hover:text-[#13538A]"
                              onClick={() => {
                                setEditingPortalMember(m);
                                setPortalMemberForm({
                                  name: m.name || "",
                                  relationType: m.relationType || "SPOUSE",
                                  relationCustom: m.relationCustom || "",
                                  gender: m.gender || "FEMALE",
                                  dateOfBirth: m.dateOfBirth
                                    ? m.dateOfBirth.substring(0, 10)
                                    : "",
                                  age: m.age ? String(m.age) : "",
                                  phone: m.phone || "",
                                  email: m.email || "",
                                  photoUrl: m.photoUrl || "",
                                  voterIdNumber: m.voterIdNumber || "",
                                  isDependent: Boolean(m.isDependent),
                                  isEmergencyContact: Boolean(
                                    m.isEmergencyContact,
                                  ),
                                  sameAddress:
                                    m.sameAddress !== undefined
                                      ? Boolean(m.sameAddress)
                                      : true,
                                  address: m.address || "",
                                  bloodGroup: m.bloodGroup || "",
                                  occupationCategory:
                                    m.occupationCategory || "PRIVATE_EMPLOYEE",
                                  occupationTitle: m.occupationTitle || "",
                                  workingOrganization:
                                    m.workingOrganization || "",
                                  workingDescription:
                                    m.workingDescription || "",
                                  incomeRange: m.incomeRange || "NOT_DISCLOSED",
                                  remarks: m.remarks || "",
                                });
                                setPortalFamilyModalOpen(true);
                              }}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-slate-400 hover:text-rose-600"
                              onClick={() => handleDeletePortalMember(m.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>

                        {/* Address & Extra Badges */}
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          {m.sameAddress === false && m.address ? (
                            <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-lg">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {m.address}
                            </span>
                          ) : (
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-2.5 py-1 rounded-lg">
                              <MapPin className="w-3 h-3 text-emerald-500" />
                              Same Address as Voter
                            </span>
                          )}

                          {m.incomeRange &&
                            m.incomeRange !== "NOT_DISCLOSED" && (
                              <span className="text-indigo-700 dark:text-indigo-300 font-semibold flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 px-2.5 py-1 rounded-lg">
                                <IndianRupee className="w-3 h-3" />
                                Income:{" "}
                                {m.incomeRange
                                  .replace("RANGE_", "")
                                  .replace(/_/g, " - ")}
                              </span>
                            )}
                        </div>

                        {/* Occupation & Working Description Box */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-xl space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                              <Briefcase className="w-3.5 h-3.5 text-[#13538A] dark:text-[#38bdf8]" />
                              {m.occupationTitle ||
                                m.occupationCategory?.replace(/_/g, " ") ||
                                "Occupation"}
                            </span>
                            {m.occupationCategory && (
                              <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] border-none font-bold uppercase">
                                {m.occupationCategory.replace(/_/g, " ")}
                              </Badge>
                            )}
                          </div>

                          {m.workingOrganization && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                              Organization:{" "}
                              <span className="font-bold text-slate-800 dark:text-slate-200">
                                {m.workingOrganization}
                              </span>
                            </p>
                          )}

                          {m.workingDescription && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed italic bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                              "{m.workingDescription}"
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* SECTION 5: WELFARE & SCHEMES */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeSection === "schemes" && (
            /* Card 4: Welfare & Government Schemes */
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-xl rounded-3xl overflow-hidden">
              <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 py-4 px-6 bg-gradient-to-r from-blue-50/50 via-slate-50/50 to-indigo-50/50 dark:from-slate-950/60 dark:via-slate-900/60 dark:to-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-[#13538A]/10 text-[#13538A] dark:text-[#38bdf8]">
                      <Award className="w-5 h-5" />
                    </div>
                    <span>Welfare & Government Schemes</span>
                    <Badge className="bg-[#13538A] text-white text-xs px-2 py-0.5 rounded-full font-bold">
                      {schemes.length} Active
                    </Badge>
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Explore latest government welfare schemes, check eligibility
                    criteria, and submit direct applications for yourself or
                    family members.
                  </CardDescription>
                </div>

                {/* Sub-tab Switcher: Available Schemes vs My Applications */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800 rounded-xl gap-1 shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setActiveSchemeTab("available")}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      activeSchemeTab === "available"
                        ? "bg-[#13538A] text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Available Schemes ({schemes.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSchemeTab("my_applications")}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      activeSchemeTab === "my_applications"
                        ? "bg-[#13538A] text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>My Applications ({myApplications.length})</span>
                  </button>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-5">
                {activeSchemeTab === "available" ? (
                  <>
                    {/* Search & Level Filters */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                      {/* Search Bar */}
                      <div className="relative w-full sm:w-80">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                          placeholder="Search schemes, benefits, department..."
                          value={schemeSearch}
                          onChange={(e) => setSchemeSearch(e.target.value)}
                          className="h-10 pl-10 pr-4 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm font-medium"
                        />
                        {schemeSearch && (
                          <button
                            onClick={() => setSchemeSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Level Pills Filter */}
                      <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                        <span className="text-xs text-slate-400 font-semibold flex items-center gap-1 mr-1 hidden md:flex">
                          <Filter className="w-3.5 h-3.5" /> Level:
                        </span>
                        {[
                          { id: "all", label: "All Schemes" },
                          { id: "CENTRAL", label: "Central Government" },
                          { id: "STATE", label: "State Government" },
                          { id: "LOCAL", label: "Local / Municipal" },
                        ].map((lvl) => (
                          <button
                            key={lvl.id}
                            type="button"
                            onClick={() => setSchemeLevelFilter(lvl.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                              schemeLevelFilter === lvl.id
                                ? "bg-[#13538A] text-white shadow-sm"
                                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                          >
                            {lvl.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Schemes Grid */}
                    {loadingSchemes ? (
                      <div className="flex flex-col items-center justify-center py-12 space-y-2">
                        <Loader2 className="w-8 h-8 animate-spin text-[#13538A] dark:text-[#38bdf8]" />
                        <p className="text-xs text-slate-400 font-medium">
                          Loading welfare schemes...
                        </p>
                      </div>
                    ) : schemes.length === 0 ? (
                      <div className="text-center py-12 border border-dashed rounded-2xl bg-slate-50/50 dark:bg-slate-950/40">
                        <Award className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                        <p className="font-bold text-base text-slate-800 dark:text-slate-200">
                          No Welfare Schemes Found
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                          {schemeSearch
                            ? `No active schemes matching "${schemeSearch}". Try a different search keyword.`
                            : "Active government schemes will appear here as soon as they are announced for your constituency."}
                        </p>
                        {schemeSearch && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSchemeSearch("")}
                            className="mt-3 rounded-xl text-xs"
                          >
                            Clear Search
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                        {schemes.map((s) => (
                          <div
                            key={s.id}
                            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-white to-slate-50/60 dark:from-slate-900 dark:to-slate-950/60 p-5 shadow-sm hover:shadow-md hover:border-[#13538A]/40 transition-all flex flex-col justify-between space-y-4 group relative"
                          >
                            <div className="space-y-3">
                              {/* Top Badges */}
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <Badge
                                    className={
                                      s.level === "CENTRAL"
                                        ? "bg-indigo-600 text-white text-[10px] font-bold"
                                        : s.level === "STATE"
                                          ? "bg-emerald-600 text-white text-[10px] font-bold"
                                          : "bg-blue-600 text-white text-[10px] font-bold"
                                    }
                                  >
                                    {s.level === "CENTRAL"
                                      ? "Central Govt"
                                      : s.level === "STATE"
                                        ? "State Govt"
                                        : "Local Govt"}
                                  </Badge>
                                  <Badge
                                    variant="outline"
                                    className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] border-slate-200 dark:border-slate-700 font-semibold"
                                  >
                                    <Building2 className="w-3 h-3 mr-1 text-[#13538A]" />
                                    {s.department}
                                  </Badge>
                                </div>

                                {s.code && (
                                  <span className="text-[10.5px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                                    {s.code}
                                  </span>
                                )}
                              </div>

                              {/* Scheme Title & Description */}
                              <div>
                                <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-[#13538A] dark:group-hover:text-[#38bdf8] transition-colors leading-snug">
                                  {s.name}
                                </h3>
                                {s.description && (
                                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                                    {s.description}
                                  </p>
                                )}
                              </div>

                              {/* Key Benefits Highlight Box */}
                              {s.benefits && (
                                <div className="bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 rounded-xl p-3 flex items-start gap-2.5">
                                  <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                                    <IndianRupee className="w-4 h-4" />
                                  </div>
                                  <div className="space-y-0.5">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 block">
                                      Key Benefits
                                    </span>
                                    <p className="text-xs text-emerald-900 dark:text-emerald-200 font-medium line-clamp-2">
                                      {s.benefits}
                                    </p>
                                  </div>
                                </div>
                              )}

                              {/* Eligibility Criteria Snippet */}
                              {s.eligibility && (
                                <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800/80">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#13538A] dark:text-[#38bdf8] shrink-0 mt-0.5" />
                                  <span className="line-clamp-2 text-[11px]">
                                    <strong>Eligibility:</strong>{" "}
                                    {s.eligibility}
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Footer & Actions */}
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedSchemeForDetail(s);
                                  setDetailModalOpen(true);
                                }}
                                className="rounded-xl text-xs font-bold gap-1 border-slate-200 dark:border-slate-700 h-9"
                              >
                                <BookOpen className="w-3.5 h-3.5 text-[#13538A]" />
                                View Guidelines
                              </Button>

                              {s.myApplication ? (
                                <div className="flex items-center gap-1.5">
                                  <Badge
                                    className={
                                      s.myApplication.status === "APPROVED"
                                        ? "bg-emerald-600 text-white text-[11px] font-bold"
                                        : s.myApplication.status === "REJECTED"
                                          ? "bg-rose-600 text-white text-[11px] font-bold"
                                          : "bg-blue-600 text-white text-[11px] font-bold"
                                    }
                                  >
                                    Applied ({s.myApplication.status})
                                  </Badge>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() =>
                                      setActiveSchemeTab("my_applications")
                                    }
                                    className="h-8 text-xs font-bold text-[#13538A] dark:text-[#38bdf8] hover:underline p-1"
                                  >
                                    View Receipt
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    setSelectedSchemeForApply(s);
                                    setApplyForMemberType("SELF");
                                    setApplyFamilyMemberId("");
                                    setApplyNotes("");
                                    setApplyModalOpen(true);
                                  }}
                                  className="bg-[#13538A] hover:bg-[#13538A]/90 text-white rounded-xl text-xs font-bold gap-1.5 shadow-md h-9 px-4"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Apply Now
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  /* ─── My Submitted Scheme Applications Tab ─── */
                  <div className="space-y-4">
                    {loadingMyApps ? (
                      <div className="flex flex-col items-center justify-center py-12 space-y-2">
                        <Loader2 className="w-8 h-8 animate-spin text-[#13538A]" />
                        <p className="text-xs text-slate-400 font-medium">
                          Loading your applications...
                        </p>
                      </div>
                    ) : myApplications.length === 0 ? (
                      <div className="text-center py-12 border border-dashed rounded-2xl bg-slate-50/50 dark:bg-slate-950/40">
                        <FileCheck className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                        <p className="font-bold text-base text-slate-800 dark:text-slate-200">
                          No Applications Submitted Yet
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                          You haven't submitted any scheme applications yet.
                          Browse available schemes and apply directly online.
                        </p>
                        <Button
                          size="sm"
                          onClick={() => setActiveSchemeTab("available")}
                          className="mt-4 bg-[#13538A] text-white rounded-xl text-xs font-bold gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Browse Available
                          Schemes
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {myApplications.map((app) => (
                          <div
                            key={app.id}
                            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950 p-5 space-y-3.5 relative"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-extrabold text-xs text-[#13538A] dark:text-[#38bdf8] bg-[#13538A]/10 dark:bg-[#38bdf8]/10 px-2 py-0.5 rounded-md">
                                    {app.applicationNumber}
                                  </span>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 text-slate-400 hover:text-slate-600"
                                    onClick={() => {
                                      navigator.clipboard.writeText(
                                        app.applicationNumber,
                                      );
                                      toast({
                                        title: "Copied",
                                        description:
                                          "Application number copied to clipboard.",
                                      });
                                    }}
                                  >
                                    <Copy className="w-3 h-3" />
                                  </Button>
                                </div>
                                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                                  {app.scheme?.name || "Government Scheme"}
                                </h4>
                              </div>

                              <Badge
                                className={
                                  app.status === "APPROVED"
                                    ? "bg-emerald-600 text-white text-xs font-bold"
                                    : app.status === "REJECTED"
                                      ? "bg-rose-600 text-white text-xs font-bold"
                                      : app.status === "UNDER_REVIEW"
                                        ? "bg-amber-600 text-white text-xs font-bold"
                                        : "bg-blue-600 text-white text-xs font-bold"
                                }
                              >
                                {app.status}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
                              <div>
                                <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                                  Beneficiary
                                </span>
                                <span className="font-bold text-slate-800 dark:text-slate-200">
                                  {app.beneficiaryName}
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                                  Applied On
                                </span>
                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                  {new Date(app.createdAt).toLocaleDateString(
                                    "en-IN",
                                    {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    },
                                  )}
                                </span>
                              </div>
                              {app.scheme?.department && (
                                <div className="col-span-2 mt-1">
                                  <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                                    Department
                                  </span>
                                  <span className="font-medium text-slate-700 dark:text-slate-300">
                                    {app.scheme.department}
                                  </span>
                                </div>
                              )}
                            </div>

                            {app.notes && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 italic bg-slate-100 dark:bg-slate-900/60 p-2 rounded-lg border border-slate-200/60 dark:border-slate-800">
                                {app.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* SECTION 6: CONSTITUENCY HELPLINES & EMERGENCY SERVICES */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeSection === "helplines" && (
            /* Constituency Helplines & Emergency Services */
            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-xl rounded-3xl overflow-hidden">
              <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 py-4 px-6 bg-slate-50/50 dark:bg-slate-950/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                      <PhoneCall className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        Constituency Helplines & Emergency Desks
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                        Official 24x7 emergency contacts, ambulance, police,
                        disaster relief, and MLA citizen desk for{" "}
                        {voter?.tenant?.constituencyName || "your constituency"}
                      </CardDescription>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Link href="/helpline" className="w-full sm:w-auto">
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full sm:w-auto border-red-500/30 text-red-600 dark:text-red-400 bg-red-500/5 hover:bg-red-500/10 rounded-xl text-xs font-bold gap-1.5 shadow-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Full Directory</span>
                    </Button>
                  </Link>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-5">
                {/* Search & Category Filter */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input
                      placeholder="Search emergency services, police, hospital, water..."
                      value={portalHelplineSearch}
                      onChange={(e) => setPortalHelplineSearch(e.target.value)}
                      className="pl-9 h-9 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                    />
                  </div>

                  {/* Category selector pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                    {[
                      { id: "ALL", label: "All Contacts" },
                      { id: "EMERGENCY", label: "Emergency" },
                      { id: "HEALTHCARE", label: "Ambulance" },
                      { id: "POLICE", label: "Police" },
                      { id: "CONSTITUENCY_OFFICE", label: "MLA Desk" },
                      { id: "WOMEN_CHILD", label: "Women & Child" },
                      { id: "ELECTRICITY", label: "Power" },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setPortalHelplineCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                          portalHelplineCategory === cat.id
                            ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Helplines Grid */}
                {loadingPortalHelplines ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="w-6 h-6 animate-spin text-[#13538A]" />
                  </div>
                ) : portalHelplines.length === 0 ? (
                  <div className="text-center py-10 border border-dashed rounded-2xl bg-slate-50/50 dark:bg-slate-950/40">
                    <PhoneCall className="w-10 h-10 mx-auto text-slate-400 mb-2" />
                    <p className="font-bold text-sm text-slate-800 dark:text-slate-200">
                      No Helpline Contacts Found
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                      {portalHelplineSearch
                        ? `No helplines matching "${portalHelplineSearch}".`
                        : "Helpline contacts will appear once configured by the constituency administration."}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {portalHelplines.map((item) => (
                      <div
                        key={item.id}
                        className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                          item.isEmergency
                            ? "border-red-500/30 bg-red-500/[0.03] hover:border-red-500/60"
                            : "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 hover:border-primary/40"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-1.5">
                            <Badge
                              variant="outline"
                              className={
                                item.isEmergency
                                  ? "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20 text-[10px] font-bold"
                                  : "text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold"
                              }
                            >
                              {item.category?.replace(/_/g, " ")}
                            </Badge>
                            <div className="flex items-center gap-1">
                              {item.is24x7 && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                  24x7
                                </span>
                              )}
                              {item.isTollFree && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                                  Toll-Free
                                </span>
                              )}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                              {item.title}
                            </h4>
                            {item.subtitle && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                                {item.subtitle}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Action Bar */}
                        <div className="space-y-2 pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
                          <div className="flex items-center justify-between gap-2">
                            <a
                              href={`tel:${item.phonePrimary}`}
                              className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-xl font-bold font-mono text-xs transition-transform active:scale-98 ${
                                item.isEmergency
                                  ? "bg-red-600 hover:bg-red-700 text-white shadow-xs"
                                  : "bg-[#13538A] hover:bg-[#13538A]/90 text-white shadow-xs"
                              }`}
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              <span>{item.phonePrimary}</span>
                            </a>

                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() =>
                                handlePortalCopyNumber(item.phonePrimary)
                              }
                              className="h-8 w-8 rounded-xl shrink-0"
                              title="Copy number"
                            >
                              {portalCopiedNumber === item.phonePrimary ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-slate-400" />
                              )}
                            </Button>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {item.areaWardCoverage || "Constituency-wide"}
                            </span>
                            {item.whatsappNumber && (
                              <a
                                href={`https://wa.me/${item.whatsappNumber.replace(/[^0-9]/g, "")}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-green-600 font-bold hover:underline"
                              >
                                <MessageSquare className="w-3 h-3" /> WhatsApp
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* ══════════════════════════════════════════════════════════════════════════ */}
          {/* SECTION 7: CONSTITUENCY GRIEVANCE & CITIZEN REQUESTS */}
          {/* ══════════════════════════════════════════════════════════════════════════ */}
          {activeSection === "grievances" && (
            /* CARD 6: Constituency Grievance & Citizen Requests */
            <Card className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-xl shadow-slate-200/40 dark:shadow-none overflow-hidden">
              <CardHeader className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-800/80 bg-gradient-to-r from-amber-500/[0.04] via-orange-500/[0.02] to-transparent">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-amber-500/25 shrink-0">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                          Constituency Grievance & Citizen Redressal
                        </CardTitle>
                        <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800 text-[10px] font-bold">
                          Direct Redressal
                        </Badge>
                      </div>
                      <CardDescription className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Submit civic issues directly to your MLA/MP constituency
                        office with official ticket tracking and SLA resolution.
                      </CardDescription>
                    </div>
                  </div>

                  {/* Quick Counter Badges */}
                  <div className="flex items-center gap-2 flex-wrap self-start md:self-auto">
                    <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300">
                      Total:{" "}
                      <span className="font-extrabold text-slate-900 dark:text-white ml-1">
                        {grievanceStats.total}
                      </span>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs font-bold text-blue-700 dark:text-blue-300">
                      Open:{" "}
                      <span className="font-extrabold ml-1">
                        {grievanceStats.open}
                      </span>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-bold text-amber-700 dark:text-amber-300">
                      In Progress:{" "}
                      <span className="font-extrabold ml-1">
                        {grievanceStats.inProgress}
                      </span>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      Resolved:{" "}
                      <span className="font-extrabold ml-1">
                        {grievanceStats.resolved}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Navigation Tabs */}
                <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-800/60">
                  <button
                    type="button"
                    onClick={() => setActiveGrievanceTab("submit")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      activeGrievanceTab === "submit"
                        ? "bg-[#13538A] text-white shadow-md shadow-blue-900/20"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Submit Grievance</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveGrievanceTab("my_list");
                      fetchMyGrievances();
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all relative ${
                      activeGrievanceTab === "my_list"
                        ? "bg-[#13538A] text-white shadow-md shadow-blue-900/20"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>My Grievance Status</span>
                    {portalGrievances.length > 0 && (
                      <span
                        className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          activeGrievanceTab === "my_list"
                            ? "bg-white/20 text-white"
                            : "bg-amber-500 text-white"
                        }`}
                      >
                        {portalGrievances.length}
                      </span>
                    )}
                  </button>
                </div>
              </CardHeader>

              <CardContent className="p-6 md:p-8">
                {activeGrievanceTab === "submit" ? (
                  // SUBMIT GRIEVANCE FORM
                  <form onSubmit={handleSubmitGrievance} className="space-y-6">
                    {/* Routing Banner */}
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/80 via-slate-50 to-indigo-50/50 dark:from-slate-800/60 dark:to-slate-800/30 border border-blue-200/60 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-[#13538A] dark:text-[#38bdf8] shrink-0" />
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200">
                            Constituent Routing:{" "}
                            <span className="text-[#13538A] dark:text-[#38bdf8]">
                              {voter?.ward?.name
                                ? `Ward No. ${voter.ward.wardNumber} - ${voter.ward.name}`
                                : "Constituency Main Division"}
                            </span>
                          </p>
                          <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                            Complainant:{" "}
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {voter?.name}
                            </span>{" "}
                            ({voter?.voterIdNumber}) • Phone:{" "}
                            {voter?.phone || "Associated Registered Mobile"}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="bg-white/80 dark:bg-slate-900 border-slate-300 dark:border-slate-700 self-start sm:self-auto text-[11px] font-semibold"
                      >
                        <Clock className="w-3 h-3 mr-1 text-amber-500" /> SLA
                        Guaranteed
                      </Badge>
                    </div>

                    {/* Category Selection */}
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                        <span>Select Grievance Category *</span>
                      </Label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                        {grievanceMeta.categories.map((cat: any) => {
                          const isSelected =
                            grvCategory === cat.label || grvCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setGrvCategory(cat.label);
                                setGrvSubcategory("");
                              }}
                              className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between h-20 ${
                                isSelected
                                  ? "bg-[#13538A]/10 border-[#13538A] dark:bg-[#13538A]/25 dark:border-[#38bdf8] shadow-sm ring-1 ring-[#13538A]"
                                  : "bg-slate-50/70 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="p-1 rounded-lg bg-white dark:bg-slate-900 shadow-xs border border-slate-200/60 dark:border-slate-800">
                                  {cat.icon === "Road" && (
                                    <MapPin className="w-3.5 h-3.5 text-amber-500" />
                                  )}
                                  {cat.icon === "Droplets" && (
                                    <Droplets className="w-3.5 h-3.5 text-blue-500" />
                                  )}
                                  {cat.icon === "Zap" && (
                                    <Zap className="w-3.5 h-3.5 text-yellow-500" />
                                  )}
                                  {cat.icon === "Trash2" && (
                                    <Trash2 className="w-3.5 h-3.5 text-emerald-500" />
                                  )}
                                  {cat.icon === "Waves" && (
                                    <Waves className="w-3.5 h-3.5 text-cyan-500" />
                                  )}
                                  {cat.icon === "Lightbulb" && (
                                    <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                                  )}
                                  {cat.icon === "HeartPulse" && (
                                    <HeartPulse className="w-3.5 h-3.5 text-rose-500" />
                                  )}
                                  {cat.icon === "GraduationCap" && (
                                    <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
                                  )}
                                  {cat.icon === "Trees" && (
                                    <Trees className="w-3.5 h-3.5 text-emerald-600" />
                                  )}
                                  {cat.icon === "ShieldAlert" && (
                                    <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                                  )}
                                  {cat.icon === "HelpCircle" && (
                                    <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                                  )}
                                </span>
                                {isSelected && (
                                  <Check className="w-4 h-4 text-[#13538A] dark:text-[#38bdf8]" />
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-xs text-slate-800 dark:text-slate-200 line-clamp-2">
                                  {cat.label}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Subcategory Pills (if category selected) */}
                    {grvCategory &&
                      (() => {
                        const selectedCatObj = grievanceMeta.categories.find(
                          (c: any) =>
                            c.label === grvCategory || c.id === grvCategory,
                        );
                        if (!selectedCatObj?.subcategories?.length) return null;
                        return (
                          <div className="space-y-1.5 p-3 rounded-2xl bg-slate-50/60 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800/60">
                            <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                              Common Issue Types / Sub-categories:
                            </Label>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedCatObj.subcategories.map(
                                (sub: string) => (
                                  <button
                                    key={sub}
                                    type="button"
                                    onClick={() =>
                                      setGrvSubcategory(
                                        grvSubcategory === sub ? "" : sub,
                                      )
                                    }
                                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                                      grvSubcategory === sub
                                        ? "bg-[#13538A] text-white shadow-xs"
                                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                                    }`}
                                  >
                                    {sub}
                                  </button>
                                ),
                              )}
                            </div>
                          </div>
                        );
                      })()}

                    {/* Subject & Priority row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2 space-y-2">
                        <Label
                          htmlFor="grvSubject"
                          className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                        >
                          Issue Title / Subject *
                        </Label>
                        <Input
                          id="grvSubject"
                          placeholder="e.g. Severely damaged road with waterlogging near Community Center"
                          value={grvSubject}
                          onChange={(e) => setGrvSubject(e.target.value)}
                          className="h-11 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs font-medium"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="grvPriority"
                          className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                        >
                          Priority
                        </Label>
                        <Select
                          value={grvPriority}
                          onValueChange={(val) => setGrvPriority(val)}
                        >
                          <SelectTrigger
                            id="grvPriority"
                            className="h-11 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs"
                          >
                            <SelectValue placeholder="Select Priority" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-xs">
                            <SelectItem value="LOW">🟢 Low Priority</SelectItem>
                            <SelectItem value="MEDIUM">
                              🔵 Medium Priority
                            </SelectItem>
                            <SelectItem value="HIGH">
                              🟠 High Priority
                            </SelectItem>
                            <SelectItem value="URGENT">
                              🔴 Urgent Priority
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Department & Location */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor="grvDept"
                          className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                        >
                          Concerned Department (Optional)
                        </Label>
                        <Select
                          value={grvDepartmentId}
                          onValueChange={(val) => setGrvDepartmentId(val)}
                        >
                          <SelectTrigger
                            id="grvDept"
                            className="h-11 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs"
                          >
                            <SelectValue placeholder="Automatic Assignment or Select Department" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-xs">
                            <SelectItem value="AUTO_ROUTING">
                              Office Auto-Routing
                            </SelectItem>
                            {grievanceMeta.departments.map((d: any) => (
                              <SelectItem key={d.id} value={d.id}>
                                {d.name} ({d.code})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="grvLoc"
                          className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                        >
                          Specific Location / Landmark
                        </Label>
                        <div className="relative">
                          <Input
                            id="grvLoc"
                            placeholder="e.g. Near Shiv Mandir, Main Market Street, Ward 4"
                            value={grvLocation}
                            onChange={(e) => setGrvLocation(e.target.value)}
                            className="h-11 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs pr-20"
                          />
                          {voter?.address && !grvLocation && (
                            <button
                              type="button"
                              onClick={() => setGrvLocation(voter.address)}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#13538A] dark:text-[#38bdf8] bg-blue-50 dark:bg-blue-950/60 px-2 py-1 rounded-md hover:underline"
                            >
                              Use Address
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label
                          htmlFor="grvDesc"
                          className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                        >
                          Detailed Issue Description *
                        </Label>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {grvDescription.length} characters
                        </span>
                      </div>
                      <Textarea
                        id="grvDesc"
                        rows={4}
                        placeholder="Describe the issue clearly: how long it has persisted, exact location, impact on residents, and any prior complaints made..."
                        value={grvDescription}
                        onChange={(e) => setGrvDescription(e.target.value)}
                        className="rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs font-normal leading-relaxed resize-none p-3.5"
                        required
                      />
                    </div>

                    {/* Evidence & Photo Upload */}
                    <div className="space-y-3">
                      <Label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center justify-between">
                        <span>Evidence Photos / Documents</span>
                        <span className="text-[11px] font-normal text-slate-400">
                          Max 10 MB per file
                        </span>
                      </Label>

                      {/* Thumbnail Previews */}
                      {grvAttachments.length > 0 && (
                        <div className="flex flex-wrap gap-3 p-3 rounded-2xl bg-slate-50/60 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800">
                          {grvAttachments.map((att: any, idx: number) => (
                            <div
                              key={idx}
                              className="relative group w-24 h-24 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-100 dark:bg-slate-900 flex items-center justify-center shadow-xs"
                            >
                              {att.fileType?.startsWith("image") ||
                              att.fileUrl.match(
                                /\.(jpg|jpeg|png|webp|gif)$/i,
                              ) ? (
                                <img
                                  src={getImageUrl(att.fileUrl)}
                                  alt={att.fileName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="text-center p-2">
                                  <FileText className="w-6 h-6 mx-auto text-[#13538A]" />
                                  <p className="text-[9px] font-medium text-slate-500 line-clamp-1 mt-1">
                                    {att.fileName}
                                  </p>
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveGrvAttachment(idx)}
                                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center opacity-90 hover:opacity-100 shadow-sm"
                                title="Remove attachment"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Upload input button */}
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold cursor-pointer transition-colors shadow-xs">
                          {uploadingGrvFile ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-[#13538A]" />
                              <span>Uploading Evidence...</span>
                            </>
                          ) : (
                            <>
                              <Paperclip className="w-4 h-4 text-[#13538A]" />
                              <span>Add Photo / Document Evidence</span>
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={handleUploadGrvAttachment}
                            disabled={uploadingGrvFile}
                            className="hidden"
                          />
                        </label>
                        <p className="text-[11px] text-slate-400">
                          Attach photo of pothole, water leak, damaged light, or
                          written letter.
                        </p>
                      </div>
                    </div>

                    {/* Submit button bar */}
                    <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>
                          Your grievance is recorded directly in the official
                          MP/MLA Constituency Registry.
                        </span>
                      </div>

                      <Button
                        type="submit"
                        disabled={
                          submittingGrievance ||
                          !grvSubject.trim() ||
                          !grvCategory ||
                          !grvDescription.trim()
                        }
                        className="bg-gradient-to-r from-[#13538A] to-[#0d3b63] hover:from-[#0d3b63] hover:to-[#082640] text-white font-extrabold h-12 px-8 rounded-2xl shadow-lg shadow-blue-900/25 flex items-center justify-center gap-2"
                      >
                        {submittingGrievance ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Registering Grievance...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>Submit Grievance</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                ) : (
                  // MY GRIEVANCES TRACKER
                  <div className="space-y-6">
                    {/* Search & Filter Header */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      <div className="relative flex-1 max-w-md">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <Input
                          placeholder="Search by ticket number, category, or keyword..."
                          value={grievanceSearch}
                          onChange={(e) => setGrievanceSearch(e.target.value)}
                          className="pl-9 h-10 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        />
                      </div>

                      {/* Filter Pills */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                        {[
                          "ALL",
                          "OPEN",
                          "IN_PROGRESS",
                          "RESOLVED",
                          "REJECTED",
                        ].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setGrievanceStatusFilter(st)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                              grievanceStatusFilter === st
                                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                            }`}
                          >
                            {st === "ALL" && "All Status"}
                            {st === "OPEN" && "Open"}
                            {st === "IN_PROGRESS" && "In Progress"}
                            {st === "RESOLVED" && "Resolved"}
                            {st === "REJECTED" && "Rejected"}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Grievances List */}
                    {loadingGrievances ? (
                      <div className="flex items-center justify-center py-16">
                        <Loader2 className="w-8 h-8 animate-spin text-[#13538A]" />
                      </div>
                    ) : portalGrievances.length === 0 ? (
                      <div className="text-center py-16 border border-dashed rounded-3xl bg-slate-50/50 dark:bg-slate-950/40 p-6 space-y-3">
                        <div className="w-14 h-14 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-600 mx-auto flex items-center justify-center">
                          <AlertTriangle className="w-7 h-7" />
                        </div>
                        <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-200">
                          No Grievances Submitted Yet
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                          If you are experiencing any issue regarding roads,
                          clean water, electricity, drainage, sanitation, or
                          safety in your ward, please click below to submit your
                          grievance directly.
                        </p>
                        <Button
                          type="button"
                          onClick={() => setActiveGrievanceTab("submit")}
                          className="bg-[#13538A] text-white text-xs font-bold rounded-xl h-10 px-5 mt-2"
                        >
                          <Plus className="w-3.5 h-3.5 mr-1.5" /> Submit First
                          Grievance
                        </Button>
                      </div>
                    ) : (
                      (() => {
                        const filtered = portalGrievances.filter((item) => {
                          if (
                            grievanceStatusFilter !== "ALL" &&
                            item.status !== grievanceStatusFilter
                          ) {
                            return false;
                          }
                          if (grievanceSearch.trim()) {
                            const q = grievanceSearch.toLowerCase();
                            const matchTicket = item.ticketNumber
                              ?.toLowerCase()
                              .includes(q);
                            const matchSubj = item.subject
                              ?.toLowerCase()
                              .includes(q);
                            const matchCat = item.category
                              ?.toLowerCase()
                              .includes(q);
                            const matchDesc = item.description
                              ?.toLowerCase()
                              .includes(q);
                            if (
                              !matchTicket &&
                              !matchSubj &&
                              !matchCat &&
                              !matchDesc
                            )
                              return false;
                          }
                          return true;
                        });

                        if (filtered.length === 0) {
                          return (
                            <div className="text-center py-12 border border-dashed rounded-2xl bg-slate-50/50 dark:bg-slate-950/40">
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                No grievances found matching the current
                                filters.
                              </p>
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-3.5">
                            {filtered.map((grv) => {
                              const statusColors: Record<string, string> = {
                                OPEN: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
                                IN_PROGRESS:
                                  "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
                                ESCALATED:
                                  "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
                                RESOLVED:
                                  "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
                                CLOSED:
                                  "bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
                                REJECTED:
                                  "bg-red-100 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
                              };

                              const priorityColors: Record<string, string> = {
                                LOW: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300",
                                MEDIUM:
                                  "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300",
                                HIGH: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300",
                                URGENT:
                                  "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 font-extrabold",
                              };

                              return (
                                <div
                                  key={grv.id}
                                  className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-xs space-y-3"
                                >
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                    {/* Ticket and category */}
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                                        <span className="font-mono font-black text-xs text-slate-900 dark:text-white">
                                          {grv.ticketNumber}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleCopyTicket(grv.ticketNumber)
                                          }
                                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ml-1"
                                          title="Copy Ticket Number"
                                        >
                                          {copiedTicketNumber ===
                                          grv.ticketNumber ? (
                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                          ) : (
                                            <Copy className="w-3.5 h-3.5" />
                                          )}
                                        </button>
                                      </div>

                                      <Badge
                                        variant="outline"
                                        className="text-xs font-bold bg-slate-50 dark:bg-slate-950"
                                      >
                                        {grv.category}
                                      </Badge>

                                      {grv.subcategory && (
                                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                                          • {grv.subcategory}
                                        </span>
                                      )}

                                      <Badge
                                        className={`text-[10px] font-bold border ${priorityColors[grv.priority] || priorityColors.MEDIUM}`}
                                      >
                                        {grv.priority}
                                      </Badge>
                                    </div>

                                    {/* Status Badge */}
                                    <div className="self-start sm:self-auto">
                                      <Badge
                                        className={`text-xs font-black uppercase tracking-wider border px-3 py-1 ${statusColors[grv.status] || statusColors.OPEN}`}
                                      >
                                        {grv.status?.replace("_", " ")}
                                      </Badge>
                                    </div>
                                  </div>

                                  {/* Subject & Description */}
                                  <div>
                                    <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                                      {grv.subject}
                                    </h4>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                                      {grv.description}
                                    </p>
                                  </div>

                                  {/* Resolution Notes preview if resolved */}
                                  {grv.resolutionNotes && (
                                    <div className="p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-300">
                                      <span className="font-bold flex items-center gap-1 mb-0.5">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />{" "}
                                        Resolution Note:
                                      </span>
                                      <span>{grv.resolutionNotes}</span>
                                    </div>
                                  )}

                                  {/* Footer Info & Details Button */}
                                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                                    <div className="flex items-center gap-3 flex-wrap text-[11px]">
                                      <span className="flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                        Filed on{" "}
                                        {new Date(
                                          grv.createdAt,
                                        ).toLocaleDateString()}
                                      </span>
                                      {grv.ward && (
                                        <span className="flex items-center gap-1">
                                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                          Ward {grv.ward.wardNumber} (
                                          {grv.ward.name})
                                        </span>
                                      )}
                                      {grv.department && (
                                        <span className="flex items-center gap-1">
                                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                                          {grv.department.name}
                                        </span>
                                      )}
                                      {grv.attachments?.length > 0 && (
                                        <span className="flex items-center gap-1 text-[#13538A] dark:text-[#38bdf8] font-bold">
                                          <Paperclip className="w-3.5 h-3.5" />
                                          {grv.attachments.length} file(s)
                                        </span>
                                      )}
                                    </div>

                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() =>
                                        handleViewGrievanceDetail(grv)
                                      }
                                      className="rounded-xl h-8 text-xs font-bold text-[#13538A] dark:text-[#38bdf8] border-[#13538A]/30 hover:bg-[#13538A]/10 self-end sm:self-auto"
                                    >
                                      <span>View Status & Timeline</span>
                                      <ChevronRight className="w-3.5 h-3.5 ml-1" />
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </main>
      </div>

      {/* Mandatory Security Setup Modal */}
      <Dialog open={forcePasswordChange} onOpenChange={() => {}}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-md rounded-3xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-xl font-extrabold text-amber-600 dark:text-amber-400">
              <ShieldCheck className="w-6 h-6" /> Mandatory Security Setup
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
              You are using your initial default password (Application Number).
              Please create a new secure password to activate full profile
              access.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleChangePassword} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label
                htmlFor="currPass"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Current Password (Application No.)
              </Label>
              <div className="relative">
                <Input
                  id="currPass"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPasswordInput}
                  onChange={(e) => setCurrentPasswordInput(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                  tabIndex={-1}
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="newPass"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                New Secure Password
              </Label>
              <div className="relative">
                <Input
                  id="newPass"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                  tabIndex={-1}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="confirmPass"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Confirm New Password
              </Label>
              <div className="relative">
                <Input
                  id="confirmPass"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter new password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={changingPassword}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-12 rounded-xl shadow-lg"
            >
              {changingPassword ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Update Password & Access Profile
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Change Password Modal */}
      <Dialog
        open={changePasswordModalOpen}
        onOpenChange={setChangePasswordModalOpen}
      >
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-md rounded-3xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-xl font-extrabold text-slate-900 dark:text-white">
              <Lock className="w-5 h-5 text-[#13538A] dark:text-[#38bdf8]" />{" "}
              Change Password
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
              Update your voter portal password.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleChangePassword} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label
                htmlFor="currPassUser"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Current Password
              </Label>
              <div className="relative">
                <Input
                  id="currPassUser"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPasswordInput}
                  onChange={(e) => setCurrentPasswordInput(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                  tabIndex={-1}
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="newPassUser"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                New Password
              </Label>
              <div className="relative">
                <Input
                  id="newPassUser"
                  type={showNewPassword ? "text" : "password"}
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                  tabIndex={-1}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="confirmPassUser"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Confirm New Password
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassUser"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={changingPassword}
              className="w-full bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold h-12 rounded-xl shadow-lg"
            >
              {changingPassword ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Update Password
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Profile Details Modal */}
      <Dialog
        open={editProfileModalOpen}
        onOpenChange={setEditProfileModalOpen}
      >
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-xl font-extrabold text-slate-900 dark:text-white">
              <Edit2 className="w-5 h-5 text-[#13538A] dark:text-[#38bdf8]" />{" "}
              Update & Verify Details
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
              Update your voter information. Mandatory fields are Name, Relative
              Name and Phone.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProfile} className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 sm:col-span-2">
                <Label
                  htmlFor="editName"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Full Name
                </Label>
                <Input
                  id="editName"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="editRelName"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Relative / Guardian Name
                </Label>
                <Input
                  id="editRelName"
                  value={editRelativeName}
                  onChange={(e) => setEditRelativeName(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="editRelType"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Relation Type
                </Label>
                <Select
                  value={editRelationType}
                  onValueChange={setEditRelationType}
                >
                  <SelectTrigger className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12">
                    <SelectValue placeholder="Select relation" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
                    <SelectItem value="F">Father</SelectItem>
                    <SelectItem value="H">Husband</SelectItem>
                    <SelectItem value="M">Mother</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="editGender"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Gender
                </Label>
                <Select value={editGender} onValueChange={setEditGender}>
                  <SelectTrigger className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="TRANSGENDER">Transgender</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="editAge"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Age
                </Label>
                <Input
                  id="editAge"
                  type="number"
                  value={editAge}
                  onChange={(e) => setEditAge(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="editBloodGroup"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Blood Group (Optional)
                </Label>
                <Select
                  value={editBloodGroup || "NONE"}
                  onValueChange={setEditBloodGroup}
                >
                  <SelectTrigger className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12">
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
                    <SelectItem value="NONE">Not specified</SelectItem>
                    <SelectItem value="A+">A+</SelectItem>
                    <SelectItem value="A-">A-</SelectItem>
                    <SelectItem value="B+">B+</SelectItem>
                    <SelectItem value="B-">B-</SelectItem>
                    <SelectItem value="AB+">AB+</SelectItem>
                    <SelectItem value="AB-">AB-</SelectItem>
                    <SelectItem value="O+">O+</SelectItem>
                    <SelectItem value="O-">O-</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label
                  htmlFor="editPhone"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Mobile Number
                </Label>
                <Input
                  id="editPhone"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12"
                  placeholder="Enter 10-digit mobile number"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label
                  htmlFor="editHouse"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  House Number
                </Label>
                <Input
                  id="editHouse"
                  value={editHouseNo}
                  onChange={(e) => setEditHouseNo(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label
                  htmlFor="editAddress"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Address
                </Label>
                <Input
                  id="editAddress"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label
                  htmlFor="editLocality"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Locality / Area
                </Label>
                <Input
                  id="editLocality"
                  value={editLocality}
                  onChange={(e) => setEditLocality(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12"
                />
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditProfileModalOpen(false)}
                className="border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingProfile}
                className="bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold rounded-xl h-12 px-5 shadow-lg"
              >
                {savingProfile ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Save Details
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* ─── Add / Edit Family Member Portal Modal ─── */}
      <Dialog
        open={portalFamilyModalOpen}
        onOpenChange={setPortalFamilyModalOpen}
      >
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-xl rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-xl font-extrabold text-slate-900 dark:text-white">
              <div className="p-2.5 rounded-xl bg-[#13538A]/10 text-[#13538A] dark:text-[#38bdf8]">
                <Users className="w-5 h-5" />
              </div>
              <span>
                {editingPortalMember
                  ? "Edit Family Member"
                  : "Add Family Member"}
              </span>
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
              Provide family member details along with their working
              description.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSavePortalMember}
            className="space-y-4 py-2 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="font-bold">Full Name *</Label>
                <Input
                  required
                  placeholder="Member Name"
                  value={portalMemberForm.name}
                  onChange={(e) =>
                    setPortalMemberForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="rounded-xl h-11"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="font-bold">Relation *</Label>
                <Select
                  value={portalMemberForm.relationType}
                  onValueChange={(val) =>
                    setPortalMemberForm((p) => ({ ...p, relationType: val }))
                  }
                >
                  <SelectTrigger className="rounded-xl h-11">
                    <SelectValue placeholder="Relation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SPOUSE">Spouse</SelectItem>
                    <SelectItem value="SON">Son</SelectItem>
                    <SelectItem value="DAUGHTER">Daughter</SelectItem>
                    <SelectItem value="FATHER">Father</SelectItem>
                    <SelectItem value="MOTHER">Mother</SelectItem>
                    <SelectItem value="BROTHER">Brother</SelectItem>
                    <SelectItem value="SISTER">Sister</SelectItem>
                    <SelectItem value="GRANDFATHER">Grandfather</SelectItem>
                    <SelectItem value="GRANDMOTHER">Grandmother</SelectItem>
                    <SelectItem value="GRANDSON">Grandson</SelectItem>
                    <SelectItem value="GRANDDAUGHTER">Granddaughter</SelectItem>
                    <SelectItem value="UNCLE">Uncle</SelectItem>
                    <SelectItem value="AUNT">Aunt</SelectItem>
                    <SelectItem value="NEPHEW">Nephew</SelectItem>
                    <SelectItem value="NIECE">Niece</SelectItem>
                    <SelectItem value="DEPENDENT">Dependent</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {portalMemberForm.relationType === "OTHER" && (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="font-bold">Custom Relation</Label>
                  <Input
                    placeholder="e.g. Maternal Uncle, Cousin"
                    value={portalMemberForm.relationCustom}
                    onChange={(e) =>
                      setPortalMemberForm((p) => ({
                        ...p,
                        relationCustom: e.target.value,
                      }))
                    }
                    className="rounded-xl h-11"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="font-bold">Gender *</Label>
                <Select
                  value={portalMemberForm.gender}
                  onValueChange={(val) =>
                    setPortalMemberForm((p) => ({ ...p, gender: val }))
                  }
                >
                  <SelectTrigger className="rounded-xl h-11">
                    <SelectValue placeholder="Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">MALE</SelectItem>
                    <SelectItem value="FEMALE">FEMALE</SelectItem>
                    <SelectItem value="TRANSGENDER">TRANSGENDER</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="font-bold">Date of Birth</Label>
                <Input
                  type="date"
                  value={portalMemberForm.dateOfBirth}
                  onChange={(e) =>
                    setPortalMemberForm((p) => ({
                      ...p,
                      dateOfBirth: e.target.value,
                    }))
                  }
                  className="rounded-xl h-11"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="font-bold">EPIC ID (Optional)</Label>
                <Input
                  placeholder="e.g. ABC1234567"
                  value={portalMemberForm.voterIdNumber}
                  onChange={(e) =>
                    setPortalMemberForm((p) => ({
                      ...p,
                      voterIdNumber: e.target.value,
                    }))
                  }
                  className="rounded-xl h-11 uppercase font-mono"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label className="font-bold">Profile Photo</Label>
                <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="relative h-12 w-12 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 shrink-0 flex items-center justify-center">
                    {portalMemberForm.photoUrl ? (
                      <img
                        src={getImageUrl(portalMemberForm.photoUrl)}
                        alt="Member Photo"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-6 w-6 text-slate-400" />
                    )}
                    {uploadingPortalMemberPhoto && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <Loader2 className="h-4 w-4 animate-spin text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-1">
                    <label
                      htmlFor="portalMemberPhotoUploadInput"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#13538A] hover:bg-[#13538A]/90 text-white rounded-xl text-xs font-bold cursor-pointer shadow-md transition-colors"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {portalMemberForm.photoUrl
                        ? "Change Photo"
                        : "Upload Photo"}
                      <input
                        id="portalMemberPhotoUploadInput"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePortalMemberPhotoUpload}
                        disabled={uploadingPortalMemberPhoto}
                      />
                    </label>
                    {portalMemberForm.photoUrl && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-rose-200 rounded-xl"
                        onClick={() =>
                          setPortalMemberForm((p: any) => ({
                            ...p,
                            photoUrl: "",
                          }))
                        }
                      >
                        <X className="h-3.5 w-3.5 mr-1" /> Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Checkboxes & Address */}
            <div className="space-y-3 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={portalMemberForm.isDependent}
                    onChange={(e) =>
                      setPortalMemberForm((p) => ({
                        ...p,
                        isDependent: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded text-[#13538A]"
                  />
                  <span className="font-bold">Is Dependent</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={portalMemberForm.isEmergencyContact}
                    onChange={(e) =>
                      setPortalMemberForm((p) => ({
                        ...p,
                        isEmergencyContact: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded text-[#13538A]"
                  />
                  <span className="font-bold text-rose-600 dark:text-rose-400">
                    Emergency Contact
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={portalMemberForm.sameAddress}
                    onChange={(e) =>
                      setPortalMemberForm((p) => ({
                        ...p,
                        sameAddress: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded text-[#13538A]"
                  />
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    Same Address as Voter
                  </span>
                </label>
              </div>

              {!portalMemberForm.sameAddress && (
                <div className="space-y-1.5 pt-1">
                  <Label className="font-bold">
                    Custom Residential Address
                  </Label>
                  <Input
                    placeholder="Enter separate address (if member lives elsewhere)"
                    value={portalMemberForm.address}
                    onChange={(e) =>
                      setPortalMemberForm((p) => ({
                        ...p,
                        address: e.target.value,
                      }))
                    }
                    className="rounded-xl bg-white dark:bg-slate-900 h-11"
                  />
                </div>
              )}
            </div>

            {/* Occupation & Working Description */}
            <div className="p-4 rounded-2xl bg-[#13538A]/5 border border-[#13538A]/20 space-y-3">
              <h5 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-[#13538A] dark:text-[#38bdf8]" />
                <span>Occupation & Work Description</span>
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="font-bold">Category</Label>
                  <Select
                    value={portalMemberForm.occupationCategory}
                    onValueChange={(val) =>
                      setPortalMemberForm((p) => ({
                        ...p,
                        occupationCategory: val,
                      }))
                    }
                  >
                    <SelectTrigger className="rounded-xl bg-white dark:bg-slate-950 h-11">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GOVERNMENT_EMPLOYEE">
                        Government Employee
                      </SelectItem>
                      <SelectItem value="PRIVATE_EMPLOYEE">
                        Private Employee
                      </SelectItem>
                      <SelectItem value="BUSINESS">
                        Business / Trader
                      </SelectItem>
                      <SelectItem value="SELF_EMPLOYED">
                        Self Employed
                      </SelectItem>
                      <SelectItem value="PROFESSIONAL">Professional</SelectItem>
                      <SelectItem value="SKILLED_WORKER">
                        Skilled Worker
                      </SelectItem>
                      <SelectItem value="DAILY_WAGE">
                        Daily Wage Worker
                      </SelectItem>
                      <SelectItem value="LABOURER">Labourer</SelectItem>
                      <SelectItem value="FARMER">Farmer</SelectItem>
                      <SelectItem value="DRIVER">Driver</SelectItem>
                      <SelectItem value="SHOPKEEPER">Shopkeeper</SelectItem>
                      <SelectItem value="STUDENT">Student</SelectItem>
                      <SelectItem value="HOMEMAKER">Homemaker</SelectItem>
                      <SelectItem value="RETIRED">Retired</SelectItem>
                      <SelectItem value="PENSIONER">Pensioner</SelectItem>
                      <SelectItem value="UNEMPLOYED">Unemployed</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bold">Designation / Job Title</Label>
                  <Input
                    placeholder="e.g. Senior Accountant"
                    value={portalMemberForm.occupationTitle}
                    onChange={(e) =>
                      setPortalMemberForm((p) => ({
                        ...p,
                        occupationTitle: e.target.value,
                      }))
                    }
                    className="rounded-xl bg-white dark:bg-slate-950 h-11"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="font-bold">Organization / Company</Label>
                  <Input
                    placeholder="e.g. ABC Pvt Ltd"
                    value={portalMemberForm.workingOrganization}
                    onChange={(e) =>
                      setPortalMemberForm((p) => ({
                        ...p,
                        workingOrganization: e.target.value,
                      }))
                    }
                    className="rounded-xl bg-white dark:bg-slate-950 h-11"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="font-bold">
                    Working Description (Tasks & Duties)
                  </Label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Handles financial audits, ledger management, and GST filing"
                    value={portalMemberForm.workingDescription}
                    onChange={(e) =>
                      setPortalMemberForm((p) => ({
                        ...p,
                        workingDescription: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#13538A]"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="font-bold">Monthly Income Bracket</Label>
                  <Select
                    value={portalMemberForm.incomeRange}
                    onValueChange={(val) =>
                      setPortalMemberForm((p) => ({ ...p, incomeRange: val }))
                    }
                  >
                    <SelectTrigger className="rounded-xl bg-white dark:bg-slate-950 h-11">
                      <SelectValue placeholder="Select Range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NOT_DISCLOSED">
                        Not Disclosed
                      </SelectItem>
                      <SelectItem value="BELOW_10000">
                        Below ₹10,000 / month
                      </SelectItem>
                      <SelectItem value="RANGE_10000_25000">
                        ₹10,000 - ₹25,000 / month
                      </SelectItem>
                      <SelectItem value="RANGE_25000_50000">
                        ₹25,000 - ₹50,000 / month
                      </SelectItem>
                      <SelectItem value="RANGE_50000_100000">
                        ₹50,000 - ₹1,00,000 / month
                      </SelectItem>
                      <SelectItem value="ABOVE_100000">
                        Above ₹1,00,000 / month
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <DialogFooter className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPortalFamilyModalOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingPortalMember}
                className="bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold rounded-xl px-6"
              >
                {savingPortalMember ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Save Family Member
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* ─── Aadhaar Identity Verification Upload Modal ─── */}
      <Dialog open={aadhaarModalOpen} onOpenChange={setAadhaarModalOpen}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-lg rounded-3xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-xl font-extrabold text-slate-900 dark:text-white">
              <div className="p-2.5 rounded-xl bg-[#13538A]/10 text-[#13538A] dark:text-[#38bdf8]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span>Aadhaar Identity Verification</span>
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
              Upload your official Aadhaar Card document image or PDF to verify
              your identity and unlock profile editing.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUploadAadhaar} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label
                htmlFor="aadhaarNum"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                12-Digit Aadhaar Card Number
              </Label>
              <Input
                id="aadhaarNum"
                placeholder="e.g. 1234 5678 9012"
                maxLength={14}
                value={aadhaarNumInput}
                onChange={(e) => setAadhaarNumInput(e.target.value)}
                className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl h-12 font-mono"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="aadhaarDocFile"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Aadhaar Card Document File (Photo / Scan / PDF) *
              </Label>
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-center hover:border-[#13538A] transition-colors cursor-pointer bg-slate-50/50 dark:bg-slate-950/40">
                <input
                  id="aadhaarDocFile"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setAadhaarFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <label
                  htmlFor="aadhaarDocFile"
                  className="cursor-pointer block"
                >
                  <Upload className="w-8 h-8 mx-auto text-[#13538A] dark:text-[#38bdf8] mb-1" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                    {aadhaarFile
                      ? aadhaarFile.name
                      : "Click to select Aadhaar image or PDF"}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Supports JPG, PNG, WEBP, or PDF files up to 10MB
                  </span>
                </label>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAadhaarModalOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={uploadingAadhaar}
                className="bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold rounded-xl h-11 px-6 shadow-lg"
              >
                {uploadingAadhaar ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Submit Verification Document
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ─── Scheme Details & Guidelines Modal ─── */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-2xl rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto">
          {selectedSchemeForDetail && (
            <>
              <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <Badge
                    className={
                      selectedSchemeForDetail.level === "CENTRAL"
                        ? "bg-indigo-600 text-white text-xs font-bold"
                        : selectedSchemeForDetail.level === "STATE"
                          ? "bg-emerald-600 text-white text-xs font-bold"
                          : "bg-blue-600 text-white text-xs font-bold"
                    }
                  >
                    {selectedSchemeForDetail.level === "CENTRAL"
                      ? "Central Government Scheme"
                      : selectedSchemeForDetail.level === "STATE"
                        ? "State Government Scheme"
                        : "Local Constituency Scheme"}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="font-semibold text-xs text-[#13538A] border-[#13538A]/30"
                  >
                    <Building2 className="w-3 h-3 mr-1" />
                    {selectedSchemeForDetail.department}
                  </Badge>
                  {selectedSchemeForDetail.code && (
                    <span className="text-xs font-mono font-bold text-slate-400">
                      Code: {selectedSchemeForDetail.code}
                    </span>
                  )}
                </div>

                <DialogTitle className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {selectedSchemeForDetail.name}
                </DialogTitle>
              </DialogHeader>

              <div className="py-3 space-y-4 text-xs sm:text-sm">
                {/* Description */}
                {selectedSchemeForDetail.description && (
                  <div className="space-y-1">
                    <h5 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider text-slate-500">
                      Scheme Overview & Objectives
                    </h5>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      {selectedSchemeForDetail.description}
                    </p>
                  </div>
                )}

                {/* Benefits Banner */}
                {selectedSchemeForDetail.benefits && (
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 space-y-1.5">
                    <h5 className="font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-emerald-600" />
                      <span>Key Financial & Social Benefits</span>
                    </h5>
                    <p className="text-emerald-800 dark:text-emerald-200 leading-relaxed font-medium">
                      {selectedSchemeForDetail.benefits}
                    </p>
                  </div>
                )}

                {/* Eligibility */}
                {selectedSchemeForDetail.eligibility && (
                  <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 space-y-1.5">
                    <h5 className="font-bold text-[#13538A] dark:text-[#38bdf8] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#13538A]" />
                      <span>Eligibility Criteria</span>
                    </h5>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {selectedSchemeForDetail.eligibility}
                    </p>
                  </div>
                )}

                {/* Required Documents */}
                {selectedSchemeForDetail.requiredDocuments && (
                  <div className="space-y-1.5">
                    <h5 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500">
                      <FileText className="w-4 h-4 text-[#13538A]" />
                      <span>Required Documents</span>
                    </h5>
                    <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                      {Array.isArray(
                        selectedSchemeForDetail.requiredDocuments,
                      ) ? (
                        <ul className="list-disc list-inside space-y-1">
                          {selectedSchemeForDetail.requiredDocuments.map(
                            (doc: any, idx: number) => (
                              <li key={idx}>
                                {typeof doc === "string"
                                  ? doc
                                  : doc.name || JSON.stringify(doc)}
                              </li>
                            ),
                          )}
                        </ul>
                      ) : typeof selectedSchemeForDetail.requiredDocuments ===
                        "string" ? (
                        <p>{selectedSchemeForDetail.requiredDocuments}</p>
                      ) : (
                        <p>
                          {JSON.stringify(
                            selectedSchemeForDetail.requiredDocuments,
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* External URL if present */}
                {selectedSchemeForDetail.applicationUrl && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
                    <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                      Official Government Portal
                    </span>
                    <a
                      href={selectedSchemeForDetail.applicationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-[#13538A] dark:text-[#38bdf8] hover:underline flex items-center gap-1"
                    >
                      <span>Visit Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              <DialogFooter className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  onClick={() => setDetailModalOpen(false)}
                  className="rounded-xl"
                >
                  Close
                </Button>

                {selectedSchemeForDetail.myApplication ? (
                  <Badge className="bg-emerald-600 text-white font-bold py-2 px-3 rounded-xl text-xs">
                    Already Applied (
                    {selectedSchemeForDetail.myApplication.status})
                  </Badge>
                ) : (
                  <Button
                    onClick={() => {
                      setDetailModalOpen(false);
                      setSelectedSchemeForApply(selectedSchemeForDetail);
                      setApplyForMemberType("SELF");
                      setApplyFamilyMemberId("");
                      setApplyNotes("");
                      setApplyModalOpen(true);
                    }}
                    className="bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold rounded-xl gap-1.5 shadow-md px-6"
                  >
                    <Sparkles className="w-4 h-4" />
                    Apply for this Scheme
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ─── Scheme Application Submission Modal ─── */}
      <Dialog open={applyModalOpen} onOpenChange={setApplyModalOpen}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-lg rounded-3xl shadow-2xl">
          {selectedSchemeForApply && (
            <form onSubmit={handleApplyScheme}>
              <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2 mb-1">
                  <Badge className="bg-[#13538A] text-white text-[10px] font-bold">
                    Scheme Application
                  </Badge>
                  <span className="text-xs text-slate-400 font-medium">
                    {selectedSchemeForApply.department}
                  </span>
                </div>
                <DialogTitle className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {selectedSchemeForApply.name}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Your details will be registered directly with the constituency
                  welfare coordinator.
                </DialogDescription>
              </DialogHeader>

              <div className="py-4 space-y-4">
                {/* Apply For: Self vs Family Member */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Apply On Behalf Of *
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setApplyForMemberType("SELF")}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        applyForMemberType === "SELF"
                          ? "border-[#13538A] bg-[#13538A]/10 text-slate-900 dark:text-white ring-2 ring-[#13538A]/20"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <User className="w-4 h-4 text-[#13538A]" />
                        <span>Self</span>
                      </div>
                      <span className="text-[11px] text-slate-500 block mt-1 truncate">
                        {voter?.name}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setApplyForMemberType("FAMILY_MEMBER")}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        applyForMemberType === "FAMILY_MEMBER"
                          ? "border-[#13538A] bg-[#13538A]/10 text-slate-900 dark:text-white ring-2 ring-[#13538A]/20"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <Users className="w-4 h-4 text-[#13538A]" />
                        <span>Family Member</span>
                      </div>
                      <span className="text-[11px] text-slate-500 block mt-1">
                        {familyMembers.length} member(s) registered
                      </span>
                    </button>
                  </div>
                </div>

                {/* If Family Member selected: Dropdown */}
                {applyForMemberType === "FAMILY_MEMBER" && (
                  <div className="space-y-1.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <Label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Select Family Member *
                    </Label>
                    {familyMembers.length === 0 ? (
                      <p className="text-xs text-amber-600 font-medium">
                        No family members added yet. Please add a family member
                        in the Family section first, or apply for Self.
                      </p>
                    ) : (
                      <Select
                        value={applyFamilyMemberId}
                        onValueChange={setApplyFamilyMemberId}
                      >
                        <SelectTrigger className="rounded-xl bg-white dark:bg-slate-900 h-11 text-xs">
                          <SelectValue placeholder="Choose a family member..." />
                        </SelectTrigger>
                        <SelectContent>
                          {familyMembers.map((m) => (
                            <SelectItem
                              key={m.id}
                              value={m.id}
                              className="text-xs"
                            >
                              {m.name} ({m.relationType} - {m.gender})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                )}

                {/* Citizen Remarks / Notes */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="applyNotes"
                    className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    Additional Remarks / Information (Optional)
                  </Label>
                  <Textarea
                    id="applyNotes"
                    placeholder="Provide any additional relevant details, specific requirements, or document numbers..."
                    value={applyNotes}
                    onChange={(e) => setApplyNotes(e.target.value)}
                    rows={3}
                    className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-xs sm:text-sm rounded-xl resize-none"
                  />
                </div>

                {/* Guarantee Banner */}
                <div className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400 bg-[#13538A]/5 p-3 rounded-xl border border-[#13538A]/10">
                  <ShieldCheck className="w-4 h-4 text-[#13538A] shrink-0 mt-0.5" />
                  <span>
                    Your application will be verified and tracked by your local
                    MLA/MP constituency office. You will receive an official
                    application number instantly.
                  </span>
                </div>
              </div>

              <DialogFooter className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setApplyModalOpen(false)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    submittingSchemeApp ||
                    (applyForMemberType === "FAMILY_MEMBER" &&
                      !applyFamilyMemberId)
                  }
                  className="bg-[#13538A] hover:bg-[#13538A]/90 text-white font-bold rounded-xl h-11 px-6 shadow-md"
                >
                  {submittingSchemeApp ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Sparkles className="w-4 h-4 mr-2" />
                  )}
                  Submit Application
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Grievance Detail & Live Timeline Stepper Modal */}
      <Dialog open={grievanceDetailOpen} onOpenChange={setGrievanceDetailOpen}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl p-6 md:p-8">
          <DialogHeader>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-[#13538A]/10 text-[#13538A] dark:text-[#38bdf8] font-mono font-black text-xs border border-[#13538A]/20">
                  {selectedGrievanceForDetail?.ticketNumber}
                </span>
                <Badge variant="outline" className="text-xs font-bold">
                  {selectedGrievanceForDetail?.category}
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Badge className="text-xs font-extrabold uppercase px-2.5 py-0.5">
                  {selectedGrievanceForDetail?.status?.replace("_", " ")}
                </Badge>
              </div>
            </div>

            <DialogTitle className="text-lg md:text-xl font-black text-slate-900 dark:text-white mt-3 text-left">
              {selectedGrievanceForDetail?.subject}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 text-left">
              Registered via Voter Portal • Official Constituency Public
              Redressal Tracking
            </DialogDescription>
          </DialogHeader>

          {loadingGrievanceDetail ? (
            <div className="py-16 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-[#13538A]" />
            </div>
          ) : selectedGrievanceForDetail ? (
            <div className="space-y-6 py-2">
              {/* Grievance Meta Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-xs">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">
                    Ward
                  </p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedGrievanceForDetail.ward?.wardNumber
                      ? `Ward ${selectedGrievanceForDetail.ward.wardNumber}`
                      : "Main"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">
                    Priority
                  </p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedGrievanceForDetail.priority}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">
                    Department
                  </p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 line-clamp-1">
                    {selectedGrievanceForDetail.department?.name ||
                      "Constituency Cell"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">
                    Date Filed
                  </p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {new Date(
                      selectedGrievanceForDetail.createdAt,
                    ).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Description & Location */}
              <div className="space-y-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Grievance Description
                </h5>
                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800 text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                  {selectedGrievanceForDetail.description}
                </div>
              </div>

              {selectedGrievanceForDetail.locationAddress && (
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800/60">
                  <MapPin className="w-4 h-4 text-[#13538A] shrink-0" />
                  <span>
                    <strong className="text-slate-800 dark:text-slate-200">
                      Reported Landmark:
                    </strong>{" "}
                    {selectedGrievanceForDetail.locationAddress}
                  </span>
                </div>
              )}

              {/* Resolution Notes (if available) */}
              {selectedGrievanceForDetail.resolutionNotes && (
                <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1.5">
                  <h5 className="font-bold text-xs text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Resolution Summary & Action Taken</span>
                  </h5>
                  <p className="text-xs text-emerald-800 dark:text-emerald-200 leading-relaxed font-medium">
                    {selectedGrievanceForDetail.resolutionNotes}
                  </p>
                </div>
              )}

              {/* Attachments */}
              {selectedGrievanceForDetail.attachments?.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>
                      Attached Evidence (
                      {selectedGrievanceForDetail.attachments.length})
                    </span>
                  </h5>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {selectedGrievanceForDetail.attachments.map((att: any) => (
                      <a
                        key={att.id}
                        href={getImageUrl(att.fileUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="group p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-[#13538A] transition-all flex items-center gap-2.5"
                      >
                        {att.fileType?.startsWith("image") ||
                        att.fileUrl.match(/\.(jpg|jpeg|png|webp)$/i) ? (
                          <img
                            src={getImageUrl(att.fileUrl)}
                            alt={att.fileName}
                            className="w-10 h-10 object-cover rounded-lg shrink-0"
                          />
                        ) : (
                          <FileText className="w-8 h-8 text-[#13538A] shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1 group-hover:text-[#13538A]">
                            {att.fileName}
                          </p>
                          <span className="text-[10px] text-slate-400 flex items-center gap-0.5 mt-0.5">
                            Open <ExternalLink className="w-2.5 h-2.5" />
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Official Timeline Stepper */}
              <div className="space-y-3 pt-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#13538A]" />
                  <span>Official Activity & Status Timeline</span>
                </h5>

                <div className="border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-950/40">
                  {selectedGrievanceForDetail.timeline?.length > 0 ? (
                    <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                      {selectedGrievanceForDetail.timeline.map(
                        (event: any, idx: number) => (
                          <div
                            key={event.id || idx}
                            className="flex items-start gap-3 relative"
                          >
                            <div className="w-6 h-6 rounded-full bg-white dark:bg-slate-900 border-2 border-[#13538A] dark:border-[#38bdf8] flex items-center justify-center shrink-0 z-10 shadow-xs">
                              <div className="w-2 h-2 rounded-full bg-[#13538A] dark:bg-[#38bdf8]" />
                            </div>
                            <div className="min-w-0 flex-1 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs space-y-1">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="font-extrabold text-slate-900 dark:text-white">
                                  {event.action === "CREATED" &&
                                    "Grievance Registered"}
                                  {event.action === "STATUS_CHANGE" &&
                                    `Status Updated: ${event.toStatus || ""}`}
                                  {event.action === "ASSIGNED" &&
                                    "Assigned to Department / Officer"}
                                  {event.action === "RESOLVED" &&
                                    "Grievance Resolved"}
                                  {event.action === "CLOSED" && "Ticket Closed"}
                                  {![
                                    "CREATED",
                                    "STATUS_CHANGE",
                                    "ASSIGNED",
                                    "RESOLVED",
                                    "CLOSED",
                                  ].includes(event.action) && event.action}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  {new Date(event.createdAt).toLocaleString()}
                                </span>
                              </div>
                              {event.comment && (
                                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                                  {event.comment}
                                </p>
                              )}
                              {event.changedBy && (
                                <p className="text-[10px] text-slate-400 italic">
                                  Action taken by: {event.changedBy}
                                </p>
                              )}
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-2">
                      No timeline entries recorded yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          <DialogFooter className="border-t border-slate-100 dark:border-slate-800 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setGrievanceDetailOpen(false)}
              className="rounded-xl w-full sm:w-auto"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
