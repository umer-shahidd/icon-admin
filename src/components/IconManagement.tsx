import React, { useMemo, useRef, useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Search, Filter, MoreHorizontal, Star, Camera, TrendingUp, Eye, EyeOff, Award, Loader2, Upload, X, Plus, Trash2, AlertTriangle, CheckCircle2, Edit, Ban } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { IconProfile } from "./IconProfile";
import { useUsers, useCreatePhotographer, useUpdateUser, useDeleteUser } from "../hooks/api/useUsers";
import { CreatePhotographerRequest, User as ApiUser } from "../lib/api/users";
import { uploadImage } from "../lib/api/uploads";
import { LocationMapPicker } from "./LocationMapPicker";
import { useForm } from "react-hook-form";
import { processValidationErrors } from "../utils/validationErrors";

const tierLabels: Record<string, string> = {
  trusted: "Trusted ICON",
  verified: "Verified ICON",
  premium: "Premium ICON",
};

const tierBadgeClasses: Record<string, string> = {
  trusted: "bg-green-100 text-green-800 hover:bg-green-100",
  verified: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  premium: "bg-purple-100 text-purple-800 hover:bg-purple-100",
};

const statusBadgeClasses: Record<string, string> = {
  active: "bg-green-100 text-green-800 hover:bg-green-100",
  suspended: "bg-red-100 text-red-800 hover:bg-red-100",
  pending: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
};

const US_STATES = [
  { value: 'AL', label: 'Alabama' },
  { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' },
  { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' },
  { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'DE', label: 'Delaware' },
  { value: 'FL', label: 'Florida' },
  { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' },
  { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' },
  { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' },
  { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' },
  { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' },
  { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' },
  { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' },
  { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' },
  { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' },
  { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' },
  { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' },
  { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' },
  { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' },
  { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' },
  { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' },
  { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' },
  { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' },
  { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' },
  { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' },
  { value: 'WY', label: 'Wyoming' },
];

const US_CITIES_BY_STATE: Record<string, string[]> = {
  'AL': ['Birmingham', 'Montgomery', 'Mobile', 'Huntsville', 'Tuscaloosa'],
  'AK': ['Anchorage', 'Fairbanks', 'Juneau', 'Sitka', 'Ketchikan'],
  'AZ': ['Phoenix', 'Tucson', 'Mesa', 'Chandler', 'Scottsdale'],
  'AR': ['Little Rock', 'Fayetteville', 'Fort Smith', 'Jonesboro', 'North Little Rock'],
  'CA': ['Los Angeles', 'San Diego', 'San Jose', 'San Francisco', 'Fresno', 'Sacramento', 'Long Beach', 'Oakland', 'Bakersfield', 'Anaheim'],
  'CO': ['Denver', 'Colorado Springs', 'Aurora', 'Fort Collins', 'Lakewood'],
  'CT': ['Bridgeport', 'New Haven', 'Hartford', 'Stamford', 'Waterbury'],
  'DE': ['Wilmington', 'Dover', 'Newark', 'Middletown', 'Smyrna'],
  'FL': ['Jacksonville', 'Miami', 'Tampa', 'Orlando', 'St. Petersburg', 'Hialeah', 'Tallahassee', 'Fort Lauderdale'],
  'GA': ['Atlanta', 'Augusta', 'Columbus', 'Savannah', 'Athens'],
  'HI': ['Honolulu', 'Hilo', 'Kailua', 'Kaneohe', 'Pearl City'],
  'ID': ['Boise', 'Nampa', 'Meridian', 'Idaho Falls', 'Pocatello'],
  'IL': ['Chicago', 'Aurora', 'Rockford', 'Joliet', 'Naperville', 'Springfield', 'Peoria'],
  'IN': ['Indianapolis', 'Fort Wayne', 'Evansville', 'South Bend', 'Carmel'],
  'IA': ['Des Moines', 'Cedar Rapids', 'Davenport', 'Sioux City', 'Iowa City'],
  'KS': ['Wichita', 'Overland Park', 'Kansas City', 'Olathe', 'Topeka'],
  'KY': ['Louisville', 'Lexington', 'Bowling Green', 'Owensboro', 'Covington'],
  'LA': ['New Orleans', 'Baton Rouge', 'Shreveport', 'Lafayette', 'Lake Charles'],
  'ME': ['Portland', 'Lewiston', 'Bangor', 'South Portland', 'Auburn'],
  'MD': ['Baltimore', 'Frederick', 'Rockville', 'Gaithersburg', 'Bowie'],
  'MA': ['Boston', 'Worcester', 'Springfield', 'Lowell', 'Cambridge'],
  'MI': ['Detroit', 'Grand Rapids', 'Warren', 'Sterling Heights', 'Lansing'],
  'MN': ['Minneapolis', 'St. Paul', 'Rochester', 'Duluth', 'Bloomington'],
  'MS': ['Jackson', 'Gulfport', 'Southaven', 'Hattiesburg', 'Biloxi'],
  'MO': ['Kansas City', 'St. Louis', 'Springfield', 'Columbia', 'Independence'],
  'MT': ['Billings', 'Missoula', 'Great Falls', 'Bozeman', 'Butte'],
  'NE': ['Omaha', 'Lincoln', 'Bellevue', 'Grand Island', 'Kearney'],
  'NV': ['Las Vegas', 'Henderson', 'Reno', 'North Las Vegas', 'Sparks'],
  'NH': ['Manchester', 'Nashua', 'Concord', 'Derry', 'Rochester'],
  'NJ': ['Newark', 'Jersey City', 'Paterson', 'Elizabeth', 'Edison'],
  'NM': ['Albuquerque', 'Las Cruces', 'Rio Rancho', 'Santa Fe', 'Roswell'],
  'NY': ['New York City', 'Buffalo', 'Rochester', 'Yonkers', 'Syracuse', 'Albany', 'New Rochelle'],
  'NC': ['Charlotte', 'Raleigh', 'Greensboro', 'Durham', 'Winston-Salem'],
  'ND': ['Fargo', 'Bismarck', 'Grand Forks', 'Minot', 'West Fargo'],
  'OH': ['Columbus', 'Cleveland', 'Cincinnati', 'Toledo', 'Akron'],
  'OK': ['Oklahoma City', 'Tulsa', 'Norman', 'Broken Arrow', 'Lawton'],
  'OR': ['Portland', 'Eugene', 'Salem', 'Gresham', 'Hillsboro'],
  'PA': ['Philadelphia', 'Pittsburgh', 'Allentown', 'Erie', 'Reading'],
  'RI': ['Providence', 'Warwick', 'Cranston', 'Pawtucket', 'East Providence'],
  'SC': ['Charleston', 'Columbia', 'North Charleston', 'Mount Pleasant', 'Rock Hill'],
  'SD': ['Sioux Falls', 'Rapid City', 'Aberdeen', 'Brookings', 'Watertown'],
  'TN': ['Nashville', 'Memphis', 'Knoxville', 'Chattanooga', 'Clarksville'],
  'TX': ['Houston', 'San Antonio', 'Dallas', 'Austin', 'Fort Worth', 'El Paso', 'Arlington', 'Corpus Christi'],
  'UT': ['Salt Lake City', 'West Valley City', 'Provo', 'West Jordan', 'Orem'],
  'VT': ['Burlington', 'Essex', 'South Burlington', 'Colchester', 'Rutland'],
  'VA': ['Virginia Beach', 'Norfolk', 'Chesapeake', 'Richmond', 'Newport News'],
  'WA': ['Seattle', 'Spokane', 'Tacoma', 'Vancouver', 'Bellevue'],
  'WV': ['Charleston', 'Huntington', 'Parkersburg', 'Morgantown', 'Wheeling'],
  'WI': ['Milwaukee', 'Madison', 'Green Bay', 'Kenosha', 'Racine'],
  'WY': ['Cheyenne', 'Casper', 'Laramie', 'Gillette', 'Rock Springs'],
};

export function IconManagement() {
  const { users: icons, isLoading, error, refetch, pagination } = useUsers({ role: 'photographer' });
  const { createPhotographer, isLoading: isCreating } = useCreatePhotographer();
  const { updateUser, isLoading: isUpdating } = useUpdateUser();
  const { deleteUser, isLoading: isDeleting } = useDeleteUser();

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10); // Default page size
  const [selectedIconId, setSelectedIconId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [iconToEdit, setIconToEdit] = useState<ApiUser | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [iconToDelete, setIconToDelete] = useState<string | null>(null);
  const isInitialMount = useRef(true);
  const previousSearchRef = useRef<string | undefined>(undefined);
  const previousTierRef = useRef<string | undefined>(undefined);
  const previousStatusRef = useRef<string | undefined>(undefined);

  const createForm = useForm<CreatePhotographerRequest>({
    mode: 'onChange',
    defaultValues: {
      role: 'photographer',
      user_role: 'user',
      first_name: '',
      last_name: '',
      name: '',
      display_name: '',
      email: '',
      password: '',
      phone: '',
      status: 'active',
      verification_status: 'verified',
      risk_level: 'low',
      badges: [],
      tags: [],
      preferences: {
        preferred_categories: [],
        booking_frequency_per_month: 0,
        preferred_payment_method: {
          type: '',
          last4: '',
          card_type: '',
        },
      },
      location: {
        city: '',
        state: '',
        country: 'US',
      },
      last_active_at: '',
      member_since: '',
      last_booking_at: '',
      risk_notes: '',
      photographer_id: '',
      tier: 'trusted',
      account_status: 'active',
      specialties: [],
      portfolio_urls: [],
      performance: {
        rating_average: 0,
        rating_count: 0,
        completion_rate_percent: 0,
        response_rate_percent: 0,
        cancel_rate_percent: 0,
      },
      jobs_total: 0,
      jobs_disputes: 0,
      cancel_rate_percent: 0,
      monthly_earnings_cents: 0,
      total_earnings_cents: 0,
      repeat_customer_percent: 0,
      response_rate_percent: 0,
      completion_rate_percent: 0,
      dispute_count: 0,
      active_since: '',
    },
  });
  
  // Image upload state
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [tagsInput, setTagsInput] = useState("");
  const [badgesInput, setBadgesInput] = useState("");
  const [preferredCategoriesInput, setPreferredCategoriesInput] = useState("");
  const [specialtiesInput, setSpecialtiesInput] = useState("");
  const [portfolioUrlsInput, setPortfolioUrlsInput] = useState("");
  const [countryCode, setCountryCode] = useState("+1");
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isEditDragOver, setIsEditDragOver] = useState(false);

  const tagsInputRef = useRef<HTMLInputElement | null>(null);
  const badgesInputRef = useRef<HTMLInputElement | null>(null);
  const preferredCategoriesInputRef = useRef<HTMLInputElement | null>(null);
  const specialtiesInputRef = useRef<HTMLInputElement | null>(null);
  const portfolioUrlsInputRef = useRef<HTMLInputElement | null>(null);

  // Input validation handlers
  const handleNoNumbersKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow: backspace, delete, tab, escape, enter, home, end, left, right arrow keys
    if ([8, 9, 27, 13, 46, 35, 36, 37, 39].indexOf(e.keyCode) !== -1 ||
      // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
      (e.keyCode === 65 && e.ctrlKey === true) ||
      (e.keyCode === 67 && e.ctrlKey === true) ||
      (e.keyCode === 86 && e.ctrlKey === true) ||
      (e.keyCode === 88 && e.ctrlKey === true)) {
      return;
    }
    // Block number keys (0-9 on main keyboard and numpad)
    if ((e.keyCode >= 48 && e.keyCode <= 57) || (e.keyCode >= 96 && e.keyCode <= 105)) {
      e.preventDefault();
    }
  };

  const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow: backspace, delete, tab, escape, enter, home, end, left, right arrow keys
    if ([8, 9, 27, 13, 46, 35, 36, 37, 39].indexOf(e.keyCode) !== -1 ||
      // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
      (e.keyCode === 65 && e.ctrlKey === true) ||
      (e.keyCode === 67 && e.ctrlKey === true) ||
      (e.keyCode === 86 && e.ctrlKey === true) ||
      (e.keyCode === 88 && e.ctrlKey === true)) {
      return;
    }
    // Only allow numbers (formatting will handle the rest)
    if ((e.keyCode >= 48 && e.keyCode <= 57) || // numbers
      (e.keyCode >= 96 && e.keyCode <= 105)) { // numpad numbers
      return;
    }
    // Block all other keys (formatting characters will be added automatically)
    e.preventDefault();
  };

  // Filter pasted content for text fields (no numbers)
  const handleNoNumbersChange = (value: string, onChange: (value: string) => void) => {
    const filtered = value.replace(/[0-9]/g, '');
    onChange(filtered);
  };

  // Phone number formatting and validation functions
  const formatUSPhoneNumber = (value: string): string => {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    
    // Limit to 10 digits (US phone number)
    const limitedDigits = digits.slice(0, 10);
    
    // Format based on length
    if (limitedDigits.length === 0) {
      return '';
    } else if (limitedDigits.length <= 3) {
      return `(${limitedDigits}`;
    } else if (limitedDigits.length <= 6) {
      return `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3)}`;
    } else {
      return `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`;
    }
  };

  const validateUSPhoneNumber = (phone: string): boolean => {
    // Remove all non-digit characters
    const digits = phone.replace(/\D/g, '');
    // US phone number should have exactly 10 digits
    return digits.length === 10;
  };

  const getFullPhoneNumber = (formattedNumber: string): string => {
    const digits = formattedNumber.replace(/\D/g, '');
    if (digits.length === 10) {
      return `${countryCode} ${formattedNumber}`;
    }
    return formattedNumber;
  };

  // Handle phone number input with auto-formatting
  const handlePhoneChange = (value: string, onChange: (value: string) => void) => {
    // Remove all non-digit characters for formatting
    const formatted = formatUSPhoneNumber(value);
    onChange(formatted);
  };

  // Edit form
  const editForm = useForm<CreatePhotographerRequest>({
    mode: 'onChange',
    defaultValues: {
      role: 'photographer',
      user_role: 'user',
      first_name: '',
      last_name: '',
      name: '',
      display_name: '',
      email: '',
      password: '',
      phone: '',
      status: 'active',
      verification_status: 'verified',
      risk_level: 'low',
      badges: [],
      tags: [],
      preferences: {
        preferred_categories: [],
        booking_frequency_per_month: 0,
        preferred_payment_method: {
          type: '',
          last4: '',
          card_type: '',
        },
      },
      location: {
        city: '',
        state: '',
        country: 'US',
      },
      last_active_at: '',
      member_since: '',
      last_booking_at: '',
      risk_notes: '',
      photographer_id: '',
      tier: 'trusted',
      account_status: 'active',
      specialties: [],
      portfolio_urls: [],
      performance: {
        rating_average: 0,
        rating_count: 0,
        completion_rate_percent: 0,
        response_rate_percent: 0,
        cancel_rate_percent: 0,
      },
      jobs_total: 0,
      jobs_disputes: 0,
      cancel_rate_percent: 0,
      monthly_earnings_cents: 0,
      total_earnings_cents: 0,
      repeat_customer_percent: 0,
      response_rate_percent: 0,
      completion_rate_percent: 0,
      dispute_count: 0,
      active_since: '',
    },
  });

  const [editTagsInput, setEditTagsInput] = useState("");
  const [editBadgesInput, setEditBadgesInput] = useState("");
  const [editPreferredCategoriesInput, setEditPreferredCategoriesInput] = useState("");
  const [editSpecialtiesInput, setEditSpecialtiesInput] = useState("");
  const [editPortfolioUrlsInput, setEditPortfolioUrlsInput] = useState("");
  const [editSelectedImage, setEditSelectedImage] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string | null>(null);
  const [editCountryCode, setEditCountryCode] = useState("+1");

  const editTagsInputRef = useRef<HTMLInputElement | null>(null);
  const editBadgesInputRef = useRef<HTMLInputElement | null>(null);
  const editPreferredCategoriesInputRef = useRef<HTMLInputElement | null>(null);
  const editSpecialtiesInputRef = useRef<HTMLInputElement | null>(null);
  const editPortfolioUrlsInputRef = useRef<HTMLInputElement | null>(null);

  const handleDialogChange = (open: boolean) => {
    setIsAddModalOpen(open);
    if (!open) {
      createForm.reset();
      setTagsInput("");
      setBadgesInput("");
      setPreferredCategoriesInput("");
      setSpecialtiesInput("");
      setPortfolioUrlsInput("");
      setSelectedImage(null);
      setImagePreview(null);
      setCountryCode("+1");
      setShowCreatePassword(false);
      setIsDragOver(false);
    }
  };

  const closeCreateDialog = () => handleDialogChange(false);

  const handleEditDialogChange = (open: boolean, icon?: ApiUser) => {
    setIsEditModalOpen(open);
    if (open && icon) {
      setIconToEdit(icon);
      // Extract country code from phone if available
      const phone = icon.phone || '';
      const phoneMatch = phone.match(/^\+(\d+)/);
      const extractedCode = phoneMatch ? `+${phoneMatch[1]}` : '+1';
      setEditCountryCode(extractedCode);
      
      // Extract phone number without country code
      const phoneWithoutCode = phone.replace(/^\+\d+\s*/, '');
      
      // Populate form with icon data
      editForm.reset({
        role: 'photographer',
        user_role: (icon.user_role === 'user' ? 'user' : 'user') as 'user',
        first_name: icon.first_name || '',
        last_name: icon.last_name || '',
        name: icon.name || '',
        display_name: icon.display_name || '',
        email: icon.email || '',
        password: '', // Don't pre-fill password
        phone: phoneWithoutCode || '',
        status: icon.status || 'active',
        verification_status: icon.verification_status || 'verified',
        risk_level: icon.risk_level || 'low',
        badges: icon.badges || [],
        tags: icon.tags || [],
        preferences: icon.preferences || {
          preferred_categories: [],
          booking_frequency_per_month: 0,
          preferred_payment_method: {
            type: '',
            last4: '',
            card_type: '',
          },
        },
        location: {
          city: icon.location?.city || '',
          state: icon.location?.state || '',
          country: icon.location?.country || 'US',
        },
        last_active_at: icon.last_active_at || '',
        member_since: icon.member_since || '',
        last_booking_at: icon.last_booking_at || '',
        risk_notes: icon.risk_notes || '',
        photographer_id: icon.photographer_id || '',
        tier: icon.tier || 'trusted',
        account_status: icon.account_status || 'active',
        specialties: icon.specialties || [],
        portfolio_urls: icon.portfolio_urls || [],
        performance: icon.performance || {
          rating_average: 0,
          rating_count: 0,
          completion_rate_percent: 0,
          response_rate_percent: 0,
          cancel_rate_percent: 0,
        },
        jobs_total: icon.jobs_total || 0,
        jobs_disputes: icon.jobs_disputes || 0,
        cancel_rate_percent: icon.cancel_rate_percent || 0,
        monthly_earnings_cents: icon.monthly_earnings_cents || 0,
        total_earnings_cents: icon.total_earnings_cents || 0,
        repeat_customer_percent: icon.repeat_customer_percent || 0,
        response_rate_percent: icon.response_rate_percent || 0,
        completion_rate_percent: icon.completion_rate_percent || 0,
        dispute_count: icon.dispute_count || 0,
        active_since: icon.active_since || '',
      });
      setEditTagsInput("");
      setEditBadgesInput("");
      setEditPreferredCategoriesInput("");
      setEditSpecialtiesInput("");
      setEditPortfolioUrlsInput("");
      setEditSelectedImage(null);
      setEditImagePreview(icon.avatar_url || null);
    } else if (!open) {
      editForm.reset();
      setEditTagsInput("");
      setEditBadgesInput("");
      setEditPreferredCategoriesInput("");
      setEditSpecialtiesInput("");
      setEditPortfolioUrlsInput("");
      setEditSelectedImage(null);
      setEditImagePreview(null);
      setEditCountryCode("+1");
      setShowEditPassword(false);
      setIsEditDragOver(false);
      setIconToEdit(null);
    }
  };

  const closeEditDialog = () => handleEditDialogChange(false);

  // Helper function to build API parameters for refetch
  const buildRefetchParams = () => {
    const searchValue = debouncedSearchTerm.trim() || undefined;
    const tierValue = tierFilter !== "all" ? tierFilter : undefined;
    const statusValue = statusFilter !== "all" ? (statusFilter as 'active' | 'suspended' | 'pending') : undefined;
    
    return {
      role: 'photographer' as const,
      search: searchValue,
      tier: tierValue,
      status: statusValue,
      page: currentPage,
      limit: pageSize,
    };
  };

  // Debounce search term - waits 500ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500); // 500ms debounce delay

    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm]);

  // Fetch icons when debounced search term, tier, status, or page changes
  useEffect(() => {
    // Build API parameters
    const params = buildRefetchParams();
    
    // Skip the initial mount - let useUsers handle the initial fetch
    if (isInitialMount.current) {
      isInitialMount.current = false;
      previousSearchRef.current = params.search;
      previousTierRef.current = params.tier;
      previousStatusRef.current = params.status;
      // Sync currentPage with pagination from initial fetch if available
      if (pagination) {
        setCurrentPage(pagination.page);
      }
      return;
    }
    
    // Only refetch if any parameter actually changed
    const searchChanged = previousSearchRef.current !== params.search;
    const tierChanged = previousTierRef.current !== params.tier;
    const statusChanged = previousStatusRef.current !== params.status;
    
    if (searchChanged || tierChanged || statusChanged) {
      // Reset to page 1 when filters change
      previousSearchRef.current = params.search;
      previousTierRef.current = params.tier;
      previousStatusRef.current = params.status;
      
      // Set page to 1 and refetch - this will trigger the effect again but that's okay
      if (currentPage !== 1) {
        setCurrentPage(1);
      }
      // Refetch immediately with page 1
      refetch({ 
        ...params, 
        page: 1,
        limit: pageSize 
      });
    } else {
      // Page changed - refetch with current page
      refetch({
        role: 'photographer' as const,
        search: params.search,
        tier: params.tier,
        status: params.status,
        page: currentPage,
        limit: pageSize,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchTerm, tierFilter, statusFilter, currentPage]);

  // Auto-update name field when first_name or last_name changes
  const firstName = createForm.watch("first_name");
  const lastName = createForm.watch("last_name");
  useEffect(() => {
    const fullName = `${firstName || ""} ${lastName || ""}`.trim();
    createForm.setValue("name", fullName);
  }, [firstName, lastName, createForm]);

  const editFirstName = editForm.watch("first_name");
  const editLastName = editForm.watch("last_name");
  useEffect(() => {
    const fullName = `${editFirstName || ""} ${editLastName || ""}`.trim();
    editForm.setValue("name", fullName);
  }, [editFirstName, editLastName, editForm]);

  // Filter out deleted icons
  const filteredIcons = icons.filter((icon) => icon.status !== 'deleted');

  const formatLocation = (location: ApiUser['location']) => {
    if (!location) return "N/A";
    const parts = [];
    if (location.city) parts.push(location.city);
    if (location.state) parts.push(location.state);
    if (location.country) parts.push(location.country);
    return parts.length ? parts.join(", ") : "N/A";
  };

  const formatCurrency = (cents: number | null | undefined) => {
    if (cents === null || cents === undefined) return "$0.00";
    return `$${(cents / 100).toFixed(2)}`;
  };

  const formatDate = (date: string | null) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString();
  };

  const getTierBadge = (tier: string | null) => {
    if (!tier) {
      return <Badge variant="secondary">Unassigned</Badge>;
    }
    return (
      <Badge className={tierBadgeClasses[tier] || "bg-gray-100 text-gray-800 hover:bg-gray-100"}>
        <Award className="h-3 w-3 mr-1" />
        {tierLabels[tier] || tier}
      </Badge>
    );
  };

  const getStatusBadge = (status: string | null) => {
    if (!status) return <Badge variant="secondary">Unknown</Badge>;
    const classes = statusBadgeClasses[status] || "bg-gray-100 text-gray-800 hover:bg-gray-100";
    return <Badge className={classes}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
  };

  const handleRowClick = (iconId: string) => {
    setSelectedIconId(iconId);
  };

  const handleStatusChange = async (iconId: string, newStatus: 'active' | 'suspended' | 'pending') => {
    try {
      await updateUser(iconId, { status: newStatus });
      const params = buildRefetchParams();
      refetch(params);
    } catch (err) {
      // toast handled inside hook
    }
  };

  const handleTierChange = async (iconId: string, tier: string) => {
    try {
      await updateUser(iconId, { tier });
      const params = buildRefetchParams();
      refetch(params);
    } catch (err) {
      // toast handled inside hook
    }
  };

  const handleDeleteClick = (iconId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setIconToDelete(iconId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!iconToDelete) return;
    try {
      await deleteUser(iconToDelete);
      setDeleteDialogOpen(false);
      setIconToDelete(null);
      const params = buildRefetchParams();
      refetch(params);
    } catch (err) {
      // toast handled inside hook
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      // Validate file size (e.g., max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }
      setSelectedImage(file);
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  // Drag and drop handlers for create dialog
  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      // Create a synthetic event to reuse existing validation logic
      const syntheticEvent = {
        target: { files: [file] }
      } as React.ChangeEvent<HTMLInputElement>;
      handleImageSelect(syntheticEvent);
    }
  };

  // Drag and drop handlers for edit dialog
  const handleEditDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEditDragOver(true);
  };

  const handleEditDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEditDragOver(false);
  };

  const handleEditDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEditDragOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      // Create a synthetic event to reuse existing validation logic
      const syntheticEvent = {
        target: { files: [file] }
      } as React.ChangeEvent<HTMLInputElement>;
      handleEditImageSelect(syntheticEvent);
    }
  };

  const handleEditImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }
      setEditSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveEditImage = () => {
    setEditSelectedImage(null);
    setEditImagePreview(null);
  };

  const handleUpdatePhotographer = async (data: CreatePhotographerRequest) => {
    if (!iconToEdit) return;
    
    try {
      let avatarUrl: string | undefined;
      
      // Upload image if one is selected
      if (editSelectedImage) {
        setIsUploadingImage(true);
        try {
          const uploadResponse = await uploadImage(editSelectedImage);
          avatarUrl = uploadResponse.url;
        } catch (uploadError: any) {
          const errorMessage = uploadError.response?.data?.message || uploadError.message || 'Failed to upload image. Please try again.';
          alert(errorMessage);
          setIsUploadingImage(false);
          return;
        } finally {
          setIsUploadingImage(false);
        }
      } else if (editImagePreview && editImagePreview.startsWith('http')) {
        // Keep existing avatar URL if no new image was selected
        avatarUrl = editImagePreview;
      }
      
      const submitData: any = {};

      if (data.first_name) submitData.first_name = data.first_name;
      if (data.last_name) submitData.last_name = data.last_name;
      if (data.name) submitData.name = data.name;
      if (data.display_name) submitData.display_name = data.display_name;
      if (data.email) submitData.email = data.email;
      if (data.password) submitData.password = data.password;
      if (data.phone) {
        // Format phone number with country code for submission
        const digits = data.phone.replace(/\D/g, '');
        const fullPhone = digits.length === 10 ? `${editCountryCode} ${data.phone}` : data.phone;
        submitData.phone = fullPhone;
      }
      if (avatarUrl) submitData.avatar_url = avatarUrl;
      if (data.status) submitData.status = data.status;
      if (data.verification_status) submitData.verification_status = data.verification_status;
      if (data.risk_level) submitData.risk_level = data.risk_level;
      if (data.photographer_id) submitData.photographer_id = data.photographer_id;
      if (data.tier) submitData.tier = data.tier;
      if (data.account_status) submitData.account_status = data.account_status;
      
      if (data.location && (
        data.location.city || data.location.state ||
        data.location.country || data.location.latitude !== undefined || data.location.longitude !== undefined
      )) {
        submitData.location = {};
        if (data.location.city) submitData.location.city = data.location.city;
        if (data.location.state) submitData.location.state = data.location.state;
        if (data.location.country) submitData.location.country = data.location.country;
        if (data.location.latitude !== undefined) submitData.location.latitude = data.location.latitude;
        if (data.location.longitude !== undefined) submitData.location.longitude = data.location.longitude;
      }

      if (data.badges && data.badges.length > 0) submitData.badges = data.badges;
      if (data.tags && data.tags.length > 0) submitData.tags = data.tags;
      if (data.specialties && data.specialties.length > 0) submitData.specialties = data.specialties;
      if (data.portfolio_urls && data.portfolio_urls.length > 0) submitData.portfolio_urls = data.portfolio_urls;

      if (data.preferences && (
        (data.preferences.preferred_categories && data.preferences.preferred_categories.length > 0) ||
        data.preferences.booking_frequency_per_month ||
        (data.preferences.preferred_payment_method && (
          data.preferences.preferred_payment_method.type ||
          data.preferences.preferred_payment_method.last4 ||
          data.preferences.preferred_payment_method.card_type
        ))
      )) {
        submitData.preferences = {};
        if (data.preferences.preferred_categories && data.preferences.preferred_categories.length > 0) {
          submitData.preferences.preferred_categories = data.preferences.preferred_categories;
        }
        if (data.preferences.booking_frequency_per_month) {
          submitData.preferences.booking_frequency_per_month = data.preferences.booking_frequency_per_month;
        }
        if (data.preferences.preferred_payment_method && (
          data.preferences.preferred_payment_method.type ||
          data.preferences.preferred_payment_method.last4 ||
          data.preferences.preferred_payment_method.card_type
        )) {
          submitData.preferences.preferred_payment_method = {};
          if (data.preferences.preferred_payment_method.type) {
            submitData.preferences.preferred_payment_method.type = data.preferences.preferred_payment_method.type;
          }
          if (data.preferences.preferred_payment_method.last4) {
            submitData.preferences.preferred_payment_method.last4 = data.preferences.preferred_payment_method.last4;
          }
          if (data.preferences.preferred_payment_method.card_type) {
            submitData.preferences.preferred_payment_method.card_type = data.preferences.preferred_payment_method.card_type;
          }
        }
      }

      if (data.member_since) submitData.member_since = data.member_since;
      if (data.last_active_at) submitData.last_active_at = data.last_active_at;
      if (data.last_booking_at) submitData.last_booking_at = data.last_booking_at;
      if (data.active_since) submitData.active_since = data.active_since;

      if (data.total_bookings !== undefined && data.total_bookings > 0) submitData.total_bookings = data.total_bookings;
      if (data.total_spent_cents !== undefined && data.total_spent_cents > 0) submitData.total_spent_cents = data.total_spent_cents;
      if (data.ltv_cents !== undefined && data.ltv_cents > 0) submitData.ltv_cents = data.ltv_cents;
      if (data.avg_booking_value_cents !== undefined && data.avg_booking_value_cents > 0) submitData.avg_booking_value_cents = data.avg_booking_value_cents;
      if (data.cancellation_rate_percent !== undefined && data.cancellation_rate_percent > 0) submitData.cancellation_rate_percent = data.cancellation_rate_percent;
      if (data.rating_average !== undefined && data.rating_average > 0) submitData.rating_average = data.rating_average;
      if (data.rating_count !== undefined && data.rating_count > 0) submitData.rating_count = data.rating_count;
      if (data.balance_cents !== undefined && data.balance_cents > 0) submitData.balance_cents = data.balance_cents;
      if (data.jobs_total !== undefined && data.jobs_total > 0) submitData.jobs_total = data.jobs_total;
      if (data.jobs_disputes !== undefined && data.jobs_disputes > 0) submitData.jobs_disputes = data.jobs_disputes;
      if (data.cancel_rate_percent !== undefined && data.cancel_rate_percent > 0) submitData.cancel_rate_percent = data.cancel_rate_percent;
      if (data.monthly_earnings_cents !== undefined && data.monthly_earnings_cents > 0) submitData.monthly_earnings_cents = data.monthly_earnings_cents;
      if (data.total_earnings_cents !== undefined && data.total_earnings_cents > 0) submitData.total_earnings_cents = data.total_earnings_cents;
      if (data.repeat_customer_percent !== undefined && data.repeat_customer_percent > 0) submitData.repeat_customer_percent = data.repeat_customer_percent;
      if (data.response_rate_percent !== undefined && data.response_rate_percent > 0) submitData.response_rate_percent = data.response_rate_percent;
      if (data.completion_rate_percent !== undefined && data.completion_rate_percent > 0) submitData.completion_rate_percent = data.completion_rate_percent;
      if (data.dispute_count !== undefined && data.dispute_count > 0) submitData.dispute_count = data.dispute_count;
      if (data.risk_notes) submitData.risk_notes = data.risk_notes;

      if (data.performance && (
        data.performance.rating_average ||
        data.performance.rating_count ||
        data.performance.completion_rate_percent ||
        data.performance.response_rate_percent ||
        data.performance.cancel_rate_percent
      )) {
        submitData.performance = {};
        if (data.performance.rating_average) submitData.performance.rating_average = data.performance.rating_average;
        if (data.performance.rating_count) submitData.performance.rating_count = data.performance.rating_count;
        if (data.performance.completion_rate_percent) submitData.performance.completion_rate_percent = data.performance.completion_rate_percent;
        if (data.performance.response_rate_percent) submitData.performance.response_rate_percent = data.performance.response_rate_percent;
        if (data.performance.cancel_rate_percent) submitData.performance.cancel_rate_percent = data.performance.cancel_rate_percent;
      }

      await updateUser(iconToEdit.id, submitData);
      closeEditDialog();
      const params = buildRefetchParams();
      refetch(params);
    } catch (err: any) {
      // Process validation errors and set them on form fields
      const hasValidationErrors = processValidationErrors(err, editForm.setError);
      
      // If validation errors were processed, don't show toast (errors are on fields)
      // Otherwise, let the hook handle the error
      if (!hasValidationErrors) {
        // handled by hook
      }
    }
  };

  const handleCreatePhotographer = async (data: CreatePhotographerRequest) => {
    try {
      let avatarUrl: string | undefined;
      
      // Upload image if one is selected
      if (selectedImage) {
        setIsUploadingImage(true);
        try {
          const uploadResponse = await uploadImage(selectedImage);
          avatarUrl = uploadResponse.url;
        } catch (uploadError: any) {
          const errorMessage = uploadError.response?.data?.message || uploadError.message || 'Failed to upload image. Please try again.';
          alert(errorMessage);
          setIsUploadingImage(false);
          return;
        } finally {
          setIsUploadingImage(false);
        }
      }
      
      const submitData: CreatePhotographerRequest = {
        role: 'photographer',
        user_role: 'user',
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        password: data.password,
        tier: data.tier || 'trusted',
      };

      if (data.name) submitData.name = data.name;
      if (data.display_name) submitData.display_name = data.display_name;
      if (data.phone) {
        // Format phone number with country code for submission
        const fullPhone = getFullPhoneNumber(data.phone);
        submitData.phone = fullPhone;
      }
      if (avatarUrl) submitData.avatar_url = avatarUrl;
      if (data.status) submitData.status = data.status;
      if (data.verification_status) submitData.verification_status = data.verification_status;
      if (data.risk_level) submitData.risk_level = data.risk_level;
      if (data.photographer_id) submitData.photographer_id = data.photographer_id;
      if (data.account_status) submitData.account_status = data.account_status;
      
      if (data.location && (
        data.location.city || data.location.state ||
        data.location.country || data.location.latitude !== undefined || data.location.longitude !== undefined
      )) {
        submitData.location = {};
        if (data.location.city) submitData.location.city = data.location.city;
        if (data.location.state) submitData.location.state = data.location.state;
        if (data.location.country) submitData.location.country = data.location.country;
        if (data.location.latitude !== undefined) submitData.location.latitude = data.location.latitude;
        if (data.location.longitude !== undefined) submitData.location.longitude = data.location.longitude;
      }

      if (data.badges && data.badges.length > 0) submitData.badges = data.badges;
      if (data.tags && data.tags.length > 0) submitData.tags = data.tags;
      if (data.specialties && data.specialties.length > 0) submitData.specialties = data.specialties;
      if (data.portfolio_urls && data.portfolio_urls.length > 0) submitData.portfolio_urls = data.portfolio_urls;

      if (data.preferences && (
        (data.preferences.preferred_categories && data.preferences.preferred_categories.length > 0) ||
        data.preferences.booking_frequency_per_month ||
        (data.preferences.preferred_payment_method && (
          data.preferences.preferred_payment_method.type ||
          data.preferences.preferred_payment_method.last4 ||
          data.preferences.preferred_payment_method.card_type
        ))
      )) {
        submitData.preferences = {};
        if (data.preferences.preferred_categories && data.preferences.preferred_categories.length > 0) {
          submitData.preferences.preferred_categories = data.preferences.preferred_categories;
        }
        if (data.preferences.booking_frequency_per_month) {
          submitData.preferences.booking_frequency_per_month = data.preferences.booking_frequency_per_month;
        }
        if (data.preferences.preferred_payment_method && (
          data.preferences.preferred_payment_method.type ||
          data.preferences.preferred_payment_method.last4 ||
          data.preferences.preferred_payment_method.card_type
        )) {
          submitData.preferences.preferred_payment_method = {};
          if (data.preferences.preferred_payment_method.type) {
            submitData.preferences.preferred_payment_method.type = data.preferences.preferred_payment_method.type;
          }
          if (data.preferences.preferred_payment_method.last4) {
            submitData.preferences.preferred_payment_method.last4 = data.preferences.preferred_payment_method.last4;
          }
          if (data.preferences.preferred_payment_method.card_type) {
            submitData.preferences.preferred_payment_method.card_type = data.preferences.preferred_payment_method.card_type;
          }
        }
      }

      if (data.member_since) submitData.member_since = data.member_since;
      if (data.last_active_at) submitData.last_active_at = data.last_active_at;
      if (data.last_booking_at) submitData.last_booking_at = data.last_booking_at;
      if (data.active_since) submitData.active_since = data.active_since;

      if (data.total_bookings !== undefined && data.total_bookings > 0) submitData.total_bookings = data.total_bookings;
      if (data.total_spent_cents !== undefined && data.total_spent_cents > 0) submitData.total_spent_cents = data.total_spent_cents;
      if (data.ltv_cents !== undefined && data.ltv_cents > 0) submitData.ltv_cents = data.ltv_cents;
      if (data.avg_booking_value_cents !== undefined && data.avg_booking_value_cents > 0) submitData.avg_booking_value_cents = data.avg_booking_value_cents;
      if (data.cancellation_rate_percent !== undefined && data.cancellation_rate_percent > 0) submitData.cancellation_rate_percent = data.cancellation_rate_percent;
      if (data.rating_average !== undefined && data.rating_average > 0) submitData.rating_average = data.rating_average;
      if (data.rating_count !== undefined && data.rating_count > 0) submitData.rating_count = data.rating_count;
      if (data.balance_cents !== undefined && data.balance_cents > 0) submitData.balance_cents = data.balance_cents;
      if (data.jobs_total !== undefined && data.jobs_total > 0) submitData.jobs_total = data.jobs_total;
      if (data.jobs_disputes !== undefined && data.jobs_disputes > 0) submitData.jobs_disputes = data.jobs_disputes;
      if (data.cancel_rate_percent !== undefined && data.cancel_rate_percent > 0) submitData.cancel_rate_percent = data.cancel_rate_percent;
      if (data.monthly_earnings_cents !== undefined && data.monthly_earnings_cents > 0) submitData.monthly_earnings_cents = data.monthly_earnings_cents;
      if (data.total_earnings_cents !== undefined && data.total_earnings_cents > 0) submitData.total_earnings_cents = data.total_earnings_cents;
      if (data.repeat_customer_percent !== undefined && data.repeat_customer_percent > 0) submitData.repeat_customer_percent = data.repeat_customer_percent;
      if (data.response_rate_percent !== undefined && data.response_rate_percent > 0) submitData.response_rate_percent = data.response_rate_percent;
      if (data.completion_rate_percent !== undefined && data.completion_rate_percent > 0) submitData.completion_rate_percent = data.completion_rate_percent;
      if (data.dispute_count !== undefined && data.dispute_count > 0) submitData.dispute_count = data.dispute_count;
      if (data.risk_notes) submitData.risk_notes = data.risk_notes;

      if (data.performance && (
        data.performance.rating_average ||
        data.performance.rating_count ||
        data.performance.completion_rate_percent ||
        data.performance.response_rate_percent ||
        data.performance.cancel_rate_percent
      )) {
        submitData.performance = {};
        if (data.performance.rating_average) submitData.performance.rating_average = data.performance.rating_average;
        if (data.performance.rating_count) submitData.performance.rating_count = data.performance.rating_count;
        if (data.performance.completion_rate_percent) submitData.performance.completion_rate_percent = data.performance.completion_rate_percent;
        if (data.performance.response_rate_percent) submitData.performance.response_rate_percent = data.performance.response_rate_percent;
        if (data.performance.cancel_rate_percent) submitData.performance.cancel_rate_percent = data.performance.cancel_rate_percent;
      }

      await createPhotographer(submitData);
      closeCreateDialog();
      const params = buildRefetchParams();
      refetch(params);
    } catch (err: any) {
      // Process validation errors and set them on form fields
      const hasValidationErrors = processValidationErrors(err, createForm.setError);
      
      // If validation errors were processed, don't show toast (errors are on fields)
      // Otherwise, let the hook handle the error
      if (!hasValidationErrors) {
        // handled by hook
      }
    }
  };

  const handleEditClick = (icon: ApiUser, e: React.MouseEvent) => {
    e.stopPropagation();
    handleEditDialogChange(true, icon);
  };

  if (selectedIconId) {
    return (
      <IconProfile
        iconId={selectedIconId}
        onBack={() => setSelectedIconId(null)}
      />
    );
  }

  if (isLoading && icons.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading photographers...</div>
      </div>
    );
  }

  if (error && icons.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="text-red-600">Error loading photographers: {error}</div>
        <Button onClick={() => refetch(buildRefetchParams())}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">ICON Management</h1>
          <p className="text-muted-foreground">Manage photographers on the platform</p>
        </div>
        <Button onClick={() => handleDialogChange(true)}>
          <Camera className="h-4 w-4 mr-2" />
          Add New ICON
        </Button>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50">
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.6)",
                backdropFilter: "blur(6px)",
              }}
              onClick={closeCreateDialog}
            />
            <div className="relative z-10 flex items-center justify-center p-4">
              <div
                style={{
                  width: "80vw",
                  maxWidth: "1280px",
                  height: "80vh",
                  backgroundColor: "var(--background)",
                  border: `1px solid var(--border)`,
                  boxShadow: "0 30px 80px rgba(0, 0, 0, 0.35)",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  borderRadius: "18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "24px",
                    borderBottom: "1px solid var(--border)",
                    flexShrink: 0,
                  }}
                >
                  <div>
                    <h2 style={{ fontSize: "20px", fontWeight: 600, margin: 0 }}>Create Photographer</h2>
                    <p style={{ color: "var(--muted-foreground)", margin: 0 }}>Fill out the details to onboard a new ICON.</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={closeCreateDialog}
                  >
                    <X className="h-5 w-5" />
                    <span className="sr-only">Close</span>
                  </Button>
                </div>
                <div style={{ flex: 1, overflow: "hidden" }}>
                  <Form {...createForm}>
                    <form
                      id="create-photographer-form"
                      onSubmit={createForm.handleSubmit(handleCreatePhotographer)}
                      style={{ height: "100%", display: "flex", flexDirection: "column" }}
                    >
                      <div
                        style={{
                          flex: 1,
                          overflowY: "auto",
                          padding: "24px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "48px",
                        }}
                      >
                    {/* Basic Info Section */}
                    <div className="space-y-4">
                      <h2 className="text-lg font-semibold border-b pb-2">Basic Information</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="first_name"
                          rules={{ required: "First name is required" }}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Name *</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  onKeyDown={handleNoNumbersKeyDown}
                                  onChange={(e) => handleNoNumbersChange(e.target.value, field.onChange)}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="last_name"
                          rules={{ required: "Last name is required" }}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Last Name *</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  onKeyDown={handleNoNumbersKeyDown}
                                  onChange={(e) => handleNoNumbersChange(e.target.value, field.onChange)}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={createForm.control}
                        name="name"
                        render={({ field }) => {
                          const fullName = `${firstName || ""} ${lastName || ""}`.trim();
                          return (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field}
                                  value={fullName}
                                  disabled
                                  className="bg-muted"
                                />
                              </FormControl>
                              <FormDescription>Automatically generated from first and last name</FormDescription>
                            </FormItem>
                          );
                        }}
                      />
                      <FormField
                        control={createForm.control}
                        name="display_name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Display Name</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormDescription>Shown in public ICON directories</FormDescription>
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="email"
                          rules={{
                            required: "Email is required",
                            pattern: {
                              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                              message: "Invalid email address",
                            },
                          }}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email *</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="sarah.chen@photographer.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="password"
                          rules={{
                            required: "Password is required",
                            minLength: {
                              value: 8,
                              message: "Password must be at least 8 characters",
                            },
                          }}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Password *</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type={showCreatePassword ? "text" : "password"} 
                                    placeholder="••••••••" 
                                    {...field} 
                                  />
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                    onClick={() => setShowCreatePassword(!showCreatePassword)}
                                  >
                                    {showCreatePassword ? (
                                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                                    ) : (
                                      <Eye className="h-4 w-4 text-muted-foreground" />
                                    )}
                                  </Button>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="photographer_id"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Photographer ID</FormLabel>
                              <FormControl>
                                <Input placeholder="a9b7c8d1-1234-5678-9abc-def012345678" {...field} />
                              </FormControl>
                              <FormDescription>Leave blank to auto-generate</FormDescription>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="tier"
                          rules={{ required: "Tier is required" }}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tier *</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select tier" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="trusted">Trusted</SelectItem>
                                  <SelectItem value="verified">Verified</SelectItem>
                                  <SelectItem value="premium">Premium</SelectItem>
                                  <SelectItem value="elite">Elite</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="account_status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Account Status</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select account status" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="active">Active</SelectItem>
                                  <SelectItem value="restricted">Restricted</SelectItem>
                                  <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Platform Status</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="active">Active</SelectItem>
                                  <SelectItem value="suspended">Suspended</SelectItem>
                                  <SelectItem value="pending">Pending</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>Default: Active</FormDescription>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="verification_status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Verification Status</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select verification status" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="verified">Verified</SelectItem>
                                  <SelectItem value="unverified">Unverified</SelectItem>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="rejected">Rejected</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>Default: Verified</FormDescription>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="risk_level"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Risk Level</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select risk level" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="low">Low</SelectItem>
                                  <SelectItem value="medium">Medium</SelectItem>
                                  <SelectItem value="high">High</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={createForm.control}
                        name="avatar_url"
                        render={() => (
                          <FormItem>
                            <FormLabel>Profile Image</FormLabel>
                            <FormControl>
                              {imagePreview ? (
                                <div className="relative w-full">
                                  <div className="relative inline-block">
                                    <img
                                      src={imagePreview}
                                      alt="Preview"
                                      className="h-32 w-32 rounded-full object-cover border-2 border-gray-200"
                                    />
                                    <Button
                                      type="button"
                                      variant="destructive"
                                      size="icon"
                                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                      onClick={handleRemoveImage}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-center justify-center w-full">
                                  <Label
                                    htmlFor="photographer-avatar"
                                    className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                                      isDragOver
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                                    }`}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                  >
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                      <Upload className={`w-8 h-8 mb-2 ${isDragOver ? 'text-blue-500' : 'text-gray-500'}`} />
                                      <p className={`mb-2 text-sm ${isDragOver ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>
                                        <span className="font-semibold">Click to upload</span> or drag and drop
                                      </p>
                                      <p className="text-xs text-gray-500">PNG, JPG, GIF (MAX. 5MB)</p>
                                    </div>
                                    <Input
                                      id="photographer-avatar"
                                      type="file"
                                      className="hidden"
                                      accept="image/*"
                                      onChange={handleImageSelect}
                                    />
                                  </Label>
                                </div>
                              )}
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Contact Section */}
                    <div className="space-y-4">
                      <h2 className="text-lg font-semibold border-b pb-2">Contact & Location</h2>
                      <FormField
                        control={createForm.control}
                        name="phone"
                        rules={{
                          validate: (value) => {
                            if (!value || value.trim() === '') return true; // Optional field
                            return validateUSPhoneNumber(value) || "Please enter a valid 10-digit US phone number";
                          }
                        }}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                              <div className="flex gap-2">
                                <Select value={countryCode} onValueChange={setCountryCode}>
                                  <SelectTrigger className="w-32">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="+1">🇺🇸 +1 (USA)</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Input 
                                  placeholder="(419) 555-1234" 
                                  {...field} 
                                  value={field.value || ''}
                                  onKeyDown={handlePhoneKeyDown}
                                  onChange={(e) => handlePhoneChange(e.target.value, field.onChange)}
                                  maxLength={14} // (419) 555-1234 = 14 chars
                                />
                              </div>
                            </FormControl>
                            <FormDescription>
                              {field.value && validateUSPhoneNumber(field.value) 
                                ? `Entered Number: ${getFullPhoneNumber(field.value)}`
                                : "Enter a 10-digit US phone number"}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="location.state"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>State</FormLabel>
                              <Select 
                                onValueChange={(value) => {
                                  field.onChange(value);
                                  // Clear city when state changes
                                  createForm.setValue("location.city", "");
                                }} 
                                value={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select state" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {US_STATES.map((state) => (
                                    <SelectItem key={state.value} value={state.value}>
                                      {state.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="location.city"
                          render={({ field }) => {
                            const selectedState = createForm.watch("location.state");
                            const availableCities = selectedState ? (US_CITIES_BY_STATE[selectedState] || []) : [];
                            const currentCity = field.value;
                            // Include current city if it's not in the list (for edit scenarios)
                            const citiesToShow = currentCity && !availableCities.includes(currentCity) 
                              ? [currentCity, ...availableCities]
                              : availableCities;
                            
                            return (
                              <FormItem>
                                <FormLabel>City</FormLabel>
                                <Select 
                                  onValueChange={field.onChange} 
                                  value={field.value}
                                  disabled={!selectedState}
                                >
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder={selectedState ? "Select city" : "Select state first"} />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {citiesToShow.map((city) => (
                                      <SelectItem key={city} value={city}>
                                        {city}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </FormItem>
                            );
                          }}
                        />
                      </div>
                      <FormField
                        control={createForm.control}
                        name="location.country"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Country</FormLabel>
                            <Select 
                              onValueChange={(value) => {
                                // Always send "US" to API regardless of display value
                                field.onChange("US");
                              }} 
                              value={field.value || "US"}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select country" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="US">US - America</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createForm.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location on Map</FormLabel>
                            <FormControl>
                              <LocationMapPicker
                                latitude={field.value?.latitude}
                                longitude={field.value?.longitude}
                                onLocationChange={(lat, lng) => {
                                  field.onChange({
                                    ...field.value,
                                    latitude: lat,
                                    longitude: lng,
                                  });
                                }}
                                height="400px"
                              />
                            </FormControl>
                            <FormDescription>Select the ICON's operating area.</FormDescription>
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* ICON Details */}
                    <div className="space-y-4">
                      <h2 className="text-lg font-semibold border-b pb-2">ICON Details</h2>
                      <FormField
                        control={createForm.control}
                        name="specialties"
                        render={({ field }) => {
                          const currentSpecialties = field.value || [];
                          const handleAddSpecialty = () => {
                            const value = specialtiesInput.trim();
                            if (!value) return;
                            if (currentSpecialties.includes(value)) {
                              setSpecialtiesInput("");
                              requestAnimationFrame(() => specialtiesInputRef.current?.focus());
                              return;
                            }
                            field.onChange([...(currentSpecialties || []), value]);
                            setSpecialtiesInput("");
                            requestAnimationFrame(() => specialtiesInputRef.current?.focus());
                          };
                          const handleRemoveSpecialty = (specialty: string) => {
                            field.onChange(currentSpecialties.filter((item: string) => item !== specialty));
                            requestAnimationFrame(() => specialtiesInputRef.current?.focus());
                          };
                          return (
                            <FormItem>
                              <FormLabel>Specialties</FormLabel>
                              <FormControl>
                                <div className="space-y-2">
                                  <div className="flex gap-2">
                                    <Input
                                      ref={specialtiesInputRef}
                                      value={specialtiesInput}
                                      onChange={(e) => setSpecialtiesInput(e.target.value)}
                                    />
                                    {specialtiesInput.trim() && (
                                      <Button type="button" variant="outline" size="icon" onClick={handleAddSpecialty}>
                                        <Plus className="h-4 w-4" />
                                      </Button>
                                    )}
                                  </div>
                                  {currentSpecialties.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {currentSpecialties.map((specialty: string) => (
                                        <Badge key={specialty} variant="secondary" className="flex items-center gap-1">
                                          {specialty}
                                          <button
                                            type="button"
                                            onClick={() => handleRemoveSpecialty(specialty)}
                                            className="rounded-full p-0.5 hover:bg-muted"
                                          >
                                            <X className="h-3 w-3" />
                                          </button>
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </FormControl>
                              <FormDescription>List each specialty individually using the plus icon</FormDescription>
                            </FormItem>
                          );
                        }}
                      />
                      <div className="space-y-4">
                        <h3 className="text-sm font-medium">Preferences</h3>
                        <FormField
                          control={createForm.control}
                          name="preferences.preferred_categories"
                          render={({ field }) => {
                            const currentCategories = field.value || [];
                            const handleAddCategory = () => {
                              const value = preferredCategoriesInput.trim();
                              if (!value) return;
                              if (currentCategories.includes(value)) {
                                setPreferredCategoriesInput("");
                                requestAnimationFrame(() => preferredCategoriesInputRef.current?.focus());
                                return;
                              }
                              field.onChange([...(currentCategories || []), value]);
                              setPreferredCategoriesInput("");
                              requestAnimationFrame(() => preferredCategoriesInputRef.current?.focus());
                            };
                            const handleRemoveCategory = (category: string) => {
                              field.onChange(currentCategories.filter((item: string) => item !== category));
                              requestAnimationFrame(() => preferredCategoriesInputRef.current?.focus());
                            };
                            return (
                              <FormItem>
                                <FormLabel>Preferred Categories</FormLabel>
                                <FormControl>
                                  <div className="space-y-2">
                                    <div className="flex gap-2">
                                      <Input
                                        ref={preferredCategoriesInputRef}
                                        value={preferredCategoriesInput}
                                        onChange={(e) => setPreferredCategoriesInput(e.target.value)}
                                      />
                                      {preferredCategoriesInput.trim() && (
                                        <Button type="button" variant="outline" size="icon" onClick={handleAddCategory}>
                                          <Plus className="h-4 w-4" />
                                        </Button>
                                      )}
                                    </div>
                                    {currentCategories.length > 0 && (
                                      <div className="flex flex-wrap gap-2">
                                        {currentCategories.map((category: string) => (
                                          <Badge key={category} variant="secondary" className="flex items-center gap-1">
                                            {category}
                                            <button
                                              type="button"
                                              onClick={() => handleRemoveCategory(category)}
                                              className="rounded-full p-0.5 hover:bg-muted"
                                            >
                                              <X className="h-3 w-3" />
                                            </button>
                                          </Badge>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </FormControl>
                              </FormItem>
                            );
                          }}
                        />
                        <FormField
                          control={createForm.control}
                          name="preferences.booking_frequency_per_month"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Booking Frequency Per Month</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="any"
                              min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <div className="space-y-4">
                          <h4 className="text-sm font-medium">Preferred Payment Method</h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                              control={createForm.control}
                              name="preferences.preferred_payment_method.type"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Type</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={createForm.control}
                              name="preferences.preferred_payment_method.last4"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Last 4</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={createForm.control}
                              name="preferences.preferred_payment_method.card_type"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Card Type</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      </div>
                      <FormField
                        control={createForm.control}
                        name="portfolio_urls"
                        render={({ field }) => {
                          const currentUrls = field.value || [];
                          const handleAddUrl = () => {
                            const value = portfolioUrlsInput.trim();
                            if (!value) return;
                            if (currentUrls.includes(value)) {
                              setPortfolioUrlsInput("");
                              requestAnimationFrame(() => portfolioUrlsInputRef.current?.focus());
                              return;
                            }
                            field.onChange([...(currentUrls || []), value]);
                            setPortfolioUrlsInput("");
                            requestAnimationFrame(() => portfolioUrlsInputRef.current?.focus());
                          };
                          const handleRemoveUrl = (url: string) => {
                            field.onChange(currentUrls.filter((item: string) => item !== url));
                            requestAnimationFrame(() => portfolioUrlsInputRef.current?.focus());
                          };
                          return (
                            <FormItem>
                              <FormLabel>Portfolio URLs</FormLabel>
                              <FormControl>
                                <div className="space-y-2">
                                  <div className="flex gap-2">
                                    <Input
                                      ref={portfolioUrlsInputRef}
                                      value={portfolioUrlsInput}
                                      onChange={(e) => setPortfolioUrlsInput(e.target.value)}
                                    />
                                    {portfolioUrlsInput.trim() && (
                                      <Button type="button" variant="outline" size="icon" onClick={handleAddUrl}>
                                        <Plus className="h-4 w-4" />
                                      </Button>
                                    )}
                                  </div>
                                  {currentUrls.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {currentUrls.map((url: string) => (
                                        <Badge key={url} variant="secondary" className="flex items-center gap-1">
                                          {url}
                                          <button
                                            type="button"
                                            onClick={() => handleRemoveUrl(url)}
                                            className="rounded-full p-0.5 hover:bg-muted"
                                          >
                                            <X className="h-3 w-3" />
                                          </button>
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </FormControl>
                              <FormDescription>Add public portfolio links individually</FormDescription>
                            </FormItem>
                          );
                        }}
                      />
                    </div>
                    {/* Tags & Recognition */}
                    <div className="space-y-4">
                      <h2 className="text-lg font-semibold border-b pb-2">Tags & Recognition</h2>
                      <FormField
                        control={createForm.control}
                        name="tags"
                        render={({ field }) => {
                          const currentTags = field.value || [];
                          const handleAddTag = () => {
                            const value = tagsInput.trim();
                            if (!value) return;
                            if (currentTags.includes(value)) {
                              setTagsInput("");
                              requestAnimationFrame(() => tagsInputRef.current?.focus());
                              return;
                            }
                            field.onChange([...(currentTags || []), value]);
                            setTagsInput("");
                            requestAnimationFrame(() => tagsInputRef.current?.focus());
                          };
                          const handleRemoveTag = (tag: string) => {
                            field.onChange(currentTags.filter((item: string) => item !== tag));
                            requestAnimationFrame(() => tagsInputRef.current?.focus());
                          };
                          return (
                            <FormItem>
                              <FormLabel>Tags</FormLabel>
                              <FormControl>
                                <div className="space-y-2">
                                  <div className="flex gap-2">
                                    <Input
                                      ref={tagsInputRef}
                                      value={tagsInput}
                                      onChange={(e) => setTagsInput(e.target.value)}
                                    />
                                    {tagsInput.trim() && (
                                      <Button type="button" variant="outline" size="icon" onClick={handleAddTag}>
                                        <Plus className="h-4 w-4" />
                                      </Button>
                                    )}
                                  </div>
                                  {currentTags.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {currentTags.map((tag: string) => (
                                        <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                                          {tag}
                                          <button
                                            type="button"
                                            onClick={() => handleRemoveTag(tag)}
                                            className="rounded-full p-0.5 hover:bg-muted"
                                          >
                                            <X className="h-3 w-3" />
                                          </button>
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </FormControl>
                              <FormDescription>Add tags individually using the plus icon</FormDescription>
                            </FormItem>
                          );
                        }}
                      />
                      <FormField
                        control={createForm.control}
                        name="badges"
                        render={({ field }) => {
                          const currentBadges = field.value || [];
                          const handleAddBadge = () => {
                            const value = badgesInput.trim();
                            if (!value) return;
                            if (currentBadges.includes(value)) {
                              setBadgesInput("");
                              requestAnimationFrame(() => badgesInputRef.current?.focus());
                              return;
                            }
                            field.onChange([...(currentBadges || []), value]);
                            setBadgesInput("");
                            requestAnimationFrame(() => badgesInputRef.current?.focus());
                          };
                          const handleRemoveBadge = (badge: string) => {
                            field.onChange(currentBadges.filter((item: string) => item !== badge));
                            requestAnimationFrame(() => badgesInputRef.current?.focus());
                          };
                          return (
                            <FormItem>
                              <FormLabel>Badges</FormLabel>
                              <FormControl>
                                <div className="space-y-2">
                                  <div className="flex gap-2">
                                    <Input
                                      ref={badgesInputRef}
                                      value={badgesInput}
                                      onChange={(e) => setBadgesInput(e.target.value)}
                                    />
                                    {badgesInput.trim() && (
                                      <Button type="button" variant="outline" size="icon" onClick={handleAddBadge}>
                                        <Plus className="h-4 w-4" />
                                      </Button>
                                    )}
                                  </div>
                                  {currentBadges.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {currentBadges.map((badge: string) => (
                                        <Badge key={badge} variant="secondary" className="flex items-center gap-1">
                                          {badge}
                                          <button
                                            type="button"
                                            onClick={() => handleRemoveBadge(badge)}
                                            className="rounded-full p-0.5 hover:bg-muted"
                                          >
                                            <X className="h-3 w-3" />
                                          </button>
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </FormControl>
                              <FormDescription>Add badges individually using the plus icon</FormDescription>
                            </FormItem>
                          );
                        }}
                      />
                    </div>

                    {/* Performance & Metrics Section */}
                    <div className="space-y-4">
                      <h2 className="text-lg font-semibold border-b pb-2">Performance & Metrics</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="jobs_total"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Total ICON Jobs</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="jobs_disputes"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Jobs With Disputes</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="monthly_earnings_cents"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Monthly Earnings (cents)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                              <FormDescription>Amount in cents</FormDescription>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="total_earnings_cents"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Total Earnings (cents)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                              min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                              <FormDescription>Amount in cents</FormDescription>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                          control={createForm.control}
                          name="cancel_rate_percent"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Cancel Rate (%)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="any"
                              min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="completion_rate_percent"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Completion Rate (%)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="any"
                              min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="response_rate_percent"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Response Rate (%)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="any"
                              min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                          control={createForm.control}
                          name="repeat_customer_percent"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Repeat Customer (%)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="any"
                                min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="dispute_count"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Dispute Count</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                              min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="total_bookings"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Total Bookings</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="total_spent_cents"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Total Spent (cents)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="ltv_cents"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Lifetime Value (cents)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                              <FormDescription>Amount in cents</FormDescription>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="avg_booking_value_cents"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Avg Booking Value (cents)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                              <FormDescription>Amount in cents</FormDescription>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="balance_cents"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Balance (cents)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                min={0}
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                              <FormDescription>Amount in cents</FormDescription>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="cancellation_rate_percent"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Cancellation Rate (%)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="any"
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="rating_average"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Rating Average</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="any"
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="rating_count"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Rating Count</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-sm font-medium">Performance Snapshot</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <FormField
                            control={createForm.control}
                            name="performance.rating_average"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Perf Rating Average</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    step="any"
                                    min={0}
                                    {...field}
                                    value={field.value || ''}
                                    onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={createForm.control}
                            name="performance.rating_count"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Perf Rating Count</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min={0}
                                    {...field}
                                    value={field.value || ''}
                                    onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={createForm.control}
                            name="performance.completion_rate_percent"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Perf Completion (%)</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    step="any"
                                    min={0}
                                    {...field}
                                    value={field.value || ''}
                                    onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={createForm.control}
                            name="performance.response_rate_percent"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Perf Response (%)</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    step="any"
                                    min={0}
                                    {...field}
                                    value={field.value || ''}
                                    onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={createForm.control}
                            name="performance.cancel_rate_percent"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Perf Cancel Rate (%)</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    step="any"
                                    min={0}
                                    {...field}
                                    value={field.value || ''}
                                    onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Additional Information Section */}
                    <div className="space-y-4">
                      <h2 className="text-lg font-semibold border-b pb-2">Key Dates & Notes</h2>
                      <FormField
                        control={createForm.control}
                        name="member_since"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Member Since</FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                {...field}
                                value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                                onChange={(e) => field.onChange(e.target.value || undefined)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createForm.control}
                        name="active_since"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Active Since</FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                {...field}
                                value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                                onChange={(e) => field.onChange(e.target.value || undefined)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createForm.control}
                        name="last_active_at"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Active At</FormLabel>
                            <FormControl>
                              <Input
                                type="datetime-local"
                                {...field}
                                value={field.value ? new Date(field.value).toISOString().slice(0, 16) : ''}
                                onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value).toISOString() : undefined)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createForm.control}
                        name="last_booking_at"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Booking At</FormLabel>
                            <FormControl>
                              <Input
                                type="datetime-local"
                                {...field}
                                value={field.value ? new Date(field.value).toISOString().slice(0, 16) : ''}
                                onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value).toISOString() : undefined)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createForm.control}
                        name="risk_notes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Risk Notes</FormLabel>
                            <FormControl>
                              <Textarea {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                    </form>
                  </Form>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                    borderTop: "1px solid var(--border)",
                    padding: "16px 24px",
                    flexShrink: 0,
                  }}
                >
                  <Button type="button" variant="outline" onClick={closeCreateDialog}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    form="create-photographer-form"
                    disabled={isCreating || isUploadingImage}
                  >
                    {isUploadingImage ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Uploading Image...
                      </>
                    ) : isCreating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create ICON"
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
        {isEditModalOpen && iconToEdit && (
          <div className="fixed inset-0 z-50">
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.6)",
                backdropFilter: "blur(6px)",
              }}
              onClick={closeEditDialog}
            />
            <div className="relative z-10 flex items-center justify-center p-4">
              <div
                style={{
                  width: "80vw",
                  maxWidth: "1280px",
                  height: "80vh",
                  backgroundColor: "var(--background)",
                  border: `1px solid var(--border)`,
                  boxShadow: "0 30px 80px rgba(0, 0, 0, 0.35)",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  borderRadius: "18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "24px",
                    borderBottom: "1px solid var(--border)",
                    flexShrink: 0,
                  }}
                >
                  <div>
                    <h2 style={{ fontSize: "20px", fontWeight: 600, margin: 0 }}>Edit Photographer</h2>
                    <p style={{ color: "var(--muted-foreground)", margin: 0 }}>Update the ICON's information.</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={closeEditDialog}
                  >
                    <X className="h-5 w-5" />
                    <span className="sr-only">Close</span>
                  </Button>
                </div>
                <div style={{ flex: 1, overflow: "hidden" }}>
                  <Form {...editForm}>
                    <form
                      id="edit-photographer-form"
                      onSubmit={editForm.handleSubmit(handleUpdatePhotographer)}
                      style={{ height: "100%", display: "flex", flexDirection: "column" }}
                    >
                      <div
                        style={{
                          flex: 1,
                          overflowY: "auto",
                          padding: "24px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "48px",
                        }}
                      >
                        {/* Basic Info Section - Same as create but with editForm */}
                        <div className="space-y-4">
                          <h2 className="text-lg font-semibold border-b pb-2">Basic Information</h2>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="first_name"
                              rules={{ required: "First name is required" }}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>First Name *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      {...field} 
                                      onKeyDown={handleNoNumbersKeyDown}
                                      onChange={(e) => handleNoNumbersChange(e.target.value, field.onChange)}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={editForm.control}
                              name="last_name"
                              rules={{ required: "Last name is required" }}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Last Name *</FormLabel>
                                  <FormControl>
                                    <Input 
                                      {...field} 
                                      onKeyDown={handleNoNumbersKeyDown}
                                      onChange={(e) => handleNoNumbersChange(e.target.value, field.onChange)}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <FormField
                            control={editForm.control}
                            name="name"
                            render={({ field }) => {
                              const fullName = `${editFirstName || ""} ${editLastName || ""}`.trim();
                              return (
                                <FormItem>
                                  <FormLabel>Full Name</FormLabel>
                                  <FormControl>
                                    <Input 
                                      {...field}
                                      value={fullName}
                                      disabled
                                      className="bg-muted"
                                    />
                                  </FormControl>
                                  <FormDescription>Automatically generated from first and last name</FormDescription>
                                </FormItem>
                              );
                            }}
                          />
                          <FormField
                            control={editForm.control}
                            name="display_name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Display Name</FormLabel>
                                <FormControl>
                                  <Input {...field} />
                                </FormControl>
                                <FormDescription>Shown in public ICON directories</FormDescription>
                              </FormItem>
                            )}
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="email"
                              rules={{
                                required: "Email is required",
                                pattern: {
                                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                  message: "Invalid email address",
                                },
                              }}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Email *</FormLabel>
                                  <FormControl>
                                    <Input type="email" placeholder="sarah.chen@photographer.com" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={editForm.control}
                              name="password"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Password</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Input 
                                        type={showEditPassword ? "text" : "password"} 
                                        placeholder="Leave blank to keep current" 
                                        {...field} 
                                      />
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                        onClick={() => setShowEditPassword(!showEditPassword)}
                                      >
                                        {showEditPassword ? (
                                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                                        ) : (
                                          <Eye className="h-4 w-4 text-muted-foreground" />
                                        )}
                                      </Button>
                                    </div>
                                  </FormControl>
                                  <FormDescription>Leave blank to keep current password</FormDescription>
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="photographer_id"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Photographer ID</FormLabel>
                                  <FormControl>
                                    <Input placeholder="a9b7c8d1-1234-5678-9abc-def012345678" {...field} />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={editForm.control}
                              name="tier"
                              rules={{ required: "Tier is required" }}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Tier *</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select tier" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="trusted">Trusted</SelectItem>
                                      <SelectItem value="verified">Verified</SelectItem>
                                      <SelectItem value="premium">Premium</SelectItem>
                                      <SelectItem value="elite">Elite</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="account_status"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Account Status</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select account status" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="active">Active</SelectItem>
                                      <SelectItem value="restricted">Restricted</SelectItem>
                                      <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={editForm.control}
                              name="status"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Platform Status</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select status" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="active">Active</SelectItem>
                                      <SelectItem value="suspended">Suspended</SelectItem>
                                      <SelectItem value="pending">Pending</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="verification_status"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Verification Status</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select verification status" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="verified">Verified</SelectItem>
                                      <SelectItem value="unverified">Unverified</SelectItem>
                                      <SelectItem value="pending">Pending</SelectItem>
                                      <SelectItem value="rejected">Rejected</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={editForm.control}
                              name="risk_level"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Risk Level</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select risk level" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="low">Low</SelectItem>
                                      <SelectItem value="medium">Medium</SelectItem>
                                      <SelectItem value="high">High</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                          </div>
                          <FormField
                            control={editForm.control}
                            name="avatar_url"
                            render={() => (
                              <FormItem>
                                <FormLabel>Profile Image</FormLabel>
                                <FormControl>
                                  {editImagePreview ? (
                                    <div className="relative w-full">
                                      <div className="relative inline-block">
                                        <img
                                          src={editImagePreview}
                                          alt="Preview"
                                          className="h-32 w-32 rounded-full object-cover border-2 border-gray-200"
                                        />
                                        <Button
                                          type="button"
                                          variant="destructive"
                                          size="icon"
                                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                          onClick={handleRemoveEditImage}
                                        >
                                          <X className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex items-center justify-center w-full">
                                      <Label
                                        htmlFor="edit-photographer-avatar"
                                        className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                                          isEditDragOver
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                                        }`}
                                        onDragOver={handleEditDragOver}
                                        onDragLeave={handleEditDragLeave}
                                        onDrop={handleEditDrop}
                                      >
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                          <Upload className={`w-8 h-8 mb-2 ${isEditDragOver ? 'text-blue-500' : 'text-gray-500'}`} />
                                          <p className={`mb-2 text-sm ${isEditDragOver ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>
                                            <span className="font-semibold">Click to upload</span> or drag and drop
                                          </p>
                                          <p className="text-xs text-gray-500">PNG, JPG, GIF (MAX. 5MB)</p>
                                        </div>
                                        <Input
                                          id="edit-photographer-avatar"
                                          type="file"
                                          className="hidden"
                                          accept="image/*"
                                          onChange={handleEditImageSelect}
                                        />
                                      </Label>
                                    </div>
                                  )}
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* Contact Section */}
                        <div className="space-y-4">
                          <h2 className="text-lg font-semibold border-b pb-2">Contact & Location</h2>
                          <FormField
                            control={editForm.control}
                            name="phone"
                            rules={{
                              validate: (value) => {
                                if (!value || value.trim() === '') return true;
                                return validateUSPhoneNumber(value) || "Please enter a valid 10-digit US phone number";
                              }
                            }}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Phone</FormLabel>
                                <FormControl>
                                  <div className="flex gap-2">
                                    <Select value={editCountryCode} onValueChange={setEditCountryCode}>
                                      <SelectTrigger className="w-32">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="+1">🇺🇸 +1 (USA)</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <Input 
                                      placeholder="(419) 555-1234" 
                                      {...field} 
                                      value={field.value || ''}
                                      onKeyDown={handlePhoneKeyDown}
                                      onChange={(e) => handlePhoneChange(e.target.value, field.onChange)}
                                      maxLength={14} // (419) 555-1234 = 14 chars
                                    />
                                  </div>
                                </FormControl>
                                <FormDescription>
                                  {field.value && validateUSPhoneNumber(field.value) 
                                    ? `Entered Number: ${editCountryCode} ${field.value}`
                                    : "Enter a 10-digit US phone number"}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="location.state"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>State</FormLabel>
                                  <Select 
                                    onValueChange={(value) => {
                                      field.onChange(value);
                                      // Clear city when state changes
                                      editForm.setValue("location.city", "");
                                    }} 
                                    value={field.value}
                                  >
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select state" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      {US_STATES.map((state) => (
                                        <SelectItem key={state.value} value={state.value}>
                                          {state.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={editForm.control}
                              name="location.city"
                              render={({ field }) => {
                                const selectedState = editForm.watch("location.state");
                                const availableCities = selectedState ? (US_CITIES_BY_STATE[selectedState] || []) : [];
                                const currentCity = field.value;
                                // Include current city if it's not in the list (for edit scenarios)
                                const citiesToShow = currentCity && !availableCities.includes(currentCity) 
                                  ? [currentCity, ...availableCities]
                                  : availableCities;
                                
                                return (
                                  <FormItem>
                                    <FormLabel>City</FormLabel>
                                    <Select 
                                      onValueChange={field.onChange} 
                                      value={field.value}
                                      disabled={!selectedState}
                                    >
                                      <FormControl>
                                        <SelectTrigger>
                                          <SelectValue placeholder={selectedState ? "Select city" : "Select state first"} />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        {citiesToShow.map((city) => (
                                          <SelectItem key={city} value={city}>
                                            {city}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </FormItem>
                                );
                              }}
                            />
                          </div>
                          <FormField
                            control={editForm.control}
                            name="location.country"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Country</FormLabel>
                                <Select 
                                  onValueChange={(value) => {
                                    // Always send "US" to API regardless of display value
                                    field.onChange("US");
                                  }} 
                                  value={field.value || "US"}
                                >
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select country" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="US">US - America</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={editForm.control}
                            name="location"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Location on Map</FormLabel>
                                <FormControl>
                                  <LocationMapPicker
                                    latitude={field.value?.latitude}
                                    longitude={field.value?.longitude}
                                    onLocationChange={(lat, lng) => {
                                      field.onChange({
                                        ...field.value,
                                        latitude: lat,
                                        longitude: lng,
                                      });
                                    }}
                                    height="400px"
                                  />
                                </FormControl>
                                <FormDescription>Select the ICON's operating area.</FormDescription>
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* ICON Details */}
                        <div className="space-y-4">
                          <h2 className="text-lg font-semibold border-b pb-2">ICON Details</h2>
                          <FormField
                            control={editForm.control}
                            name="specialties"
                            render={({ field }) => {
                              const currentSpecialties = field.value || [];
                              const handleAddSpecialty = () => {
                                const value = editSpecialtiesInput.trim();
                                if (!value) return;
                                if (currentSpecialties.includes(value)) {
                                  setEditSpecialtiesInput("");
                                  requestAnimationFrame(() => editSpecialtiesInputRef.current?.focus());
                                  return;
                                }
                                field.onChange([...(currentSpecialties || []), value]);
                                setEditSpecialtiesInput("");
                                requestAnimationFrame(() => editSpecialtiesInputRef.current?.focus());
                              };
                              const handleRemoveSpecialty = (specialty: string) => {
                                field.onChange(currentSpecialties.filter((item: string) => item !== specialty));
                                requestAnimationFrame(() => editSpecialtiesInputRef.current?.focus());
                              };
                              return (
                                <FormItem>
                                  <FormLabel>Specialties</FormLabel>
                                  <FormControl>
                                    <div className="space-y-2">
                                      <div className="flex gap-2">
                                        <Input
                                          ref={editSpecialtiesInputRef}
                                          value={editSpecialtiesInput}
                                          onChange={(e) => setEditSpecialtiesInput(e.target.value)}
                                        />
                                        {editSpecialtiesInput.trim() && (
                                          <Button type="button" variant="outline" size="icon" onClick={handleAddSpecialty}>
                                            <Plus className="h-4 w-4" />
                                          </Button>
                                        )}
                                      </div>
                                      {currentSpecialties.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                          {currentSpecialties.map((specialty: string) => (
                                            <Badge key={specialty} variant="secondary" className="flex items-center gap-1">
                                              {specialty}
                                              <button
                                                type="button"
                                                onClick={() => handleRemoveSpecialty(specialty)}
                                                className="rounded-full p-0.5 hover:bg-muted"
                                              >
                                                <X className="h-3 w-3" />
                                              </button>
                                            </Badge>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </FormControl>
                                </FormItem>
                              );
                            }}
                          />
                          <FormField
                            control={editForm.control}
                            name="portfolio_urls"
                            render={({ field }) => {
                              const currentUrls = field.value || [];
                              const handleAddUrl = () => {
                                const value = editPortfolioUrlsInput.trim();
                                if (!value) return;
                                if (currentUrls.includes(value)) {
                                  setEditPortfolioUrlsInput("");
                                  requestAnimationFrame(() => editPortfolioUrlsInputRef.current?.focus());
                                  return;
                                }
                                field.onChange([...(currentUrls || []), value]);
                                setEditPortfolioUrlsInput("");
                                requestAnimationFrame(() => editPortfolioUrlsInputRef.current?.focus());
                              };
                              const handleRemoveUrl = (url: string) => {
                                field.onChange(currentUrls.filter((item: string) => item !== url));
                                requestAnimationFrame(() => editPortfolioUrlsInputRef.current?.focus());
                              };
                              return (
                                <FormItem>
                                  <FormLabel>Portfolio URLs</FormLabel>
                                  <FormControl>
                                    <div className="space-y-2">
                                      <div className="flex gap-2">
                                        <Input
                                          ref={editPortfolioUrlsInputRef}
                                          value={editPortfolioUrlsInput}
                                          onChange={(e) => setEditPortfolioUrlsInput(e.target.value)}
                                        />
                                        {editPortfolioUrlsInput.trim() && (
                                          <Button type="button" variant="outline" size="icon" onClick={handleAddUrl}>
                                            <Plus className="h-4 w-4" />
                                          </Button>
                                        )}
                                      </div>
                                      {currentUrls.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                          {currentUrls.map((url: string) => (
                                            <Badge key={url} variant="secondary" className="flex items-center gap-1">
                                              {url}
                                              <button
                                                type="button"
                                                onClick={() => handleRemoveUrl(url)}
                                                className="rounded-full p-0.5 hover:bg-muted"
                                              >
                                                <X className="h-3 w-3" />
                                              </button>
                                            </Badge>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </FormControl>
                                </FormItem>
                              );
                            }}
                          />
                        </div>

                        {/* Performance & Metrics Section */}
                        <div className="space-y-4">
                          <h2 className="text-lg font-semibold border-b pb-2">Performance & Metrics</h2>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="jobs_total"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Total ICON Jobs</FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      min={0}
                                      {...field}
                                      value={field.value || ''}
                                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={editForm.control}
                              name="monthly_earnings_cents"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Monthly Earnings (cents)</FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      min={0}
                                      {...field}
                                      value={field.value || ''}
                                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                              control={editForm.control}
                              name="cancel_rate_percent"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Cancel Rate (%)</FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      step="any"
                                      min={0}
                                      {...field}
                                      value={field.value || ''}
                                      onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={editForm.control}
                              name="completion_rate_percent"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Completion Rate (%)</FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      step="any"
                                      min={0}
                                      {...field}
                                      value={field.value || ''}
                                      onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={editForm.control}
                              name="response_rate_percent"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Response Rate (%)</FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      step="any"
                                      min={0}
                                      {...field}
                                      value={field.value || ''}
                                      onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        {/* Additional Information Section */}
                        <div className="space-y-4">
                          <h2 className="text-lg font-semibold border-b pb-2">Key Dates & Notes</h2>
                          <FormField
                            control={editForm.control}
                            name="risk_notes"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Risk Notes</FormLabel>
                                <FormControl>
                                  <Textarea {...field} />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "flex-end",
                          gap: "12px",
                          borderTop: "1px solid var(--border)",
                          padding: "16px 24px",
                          flexShrink: 0,
                        }}
                      >
                        <Button type="button" variant="outline" onClick={closeEditDialog}>
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          form="edit-photographer-form"
                          disabled={isUpdating || isUploadingImage}
                        >
                          {isUploadingImage ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Uploading Image...
                            </>
                          ) : isUpdating ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Updating...
                            </>
                          ) : (
                            "Update ICON"
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}} className="flex items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total ICONS</p>
                <p className="text-2xl font-bold">{filteredIcons.length}</p>
              </div>
              <Camera className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Rating</p>
                <p className="text-2xl font-bold flex items-center gap-1">
                  {filteredIcons.length ? (filteredIcons.reduce((sum, i) => sum + (i.rating_average || 0), 0) / filteredIcons.length).toFixed(1) : "0.0"}
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                </p>
              </div>
              <TrendingUp className="h-6 w-6 text-green-600" />

            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}} className="flex items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active ICONS</p>
                <p className="text-2xl font-bold">{filteredIcons.filter((i) => i.status === 'active').length}</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}} className="flex items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Elite ICONs</p>
                <p className="text-2xl font-bold">{filteredIcons.filter((i) => i.tier === 'elite').length}</p>
              </div>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <Star className="h-5 w-5 text-purple-600 fill-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>             
              <div>
                <p className="text-sm font-medium text-muted-foreground">High Risk</p>
                <p className="text-2xl font-bold">{filteredIcons.filter((i) => i.risk_level === 'high').length}</p>
              </div>
              <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search ICONs by name, email, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="trusted">Trusted</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="elite">Elite</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            ICONs {!isLoading && pagination ? `(${pagination.total})` : filteredIcons.length > 0 ? `(${filteredIcons.length})` : ''} - Click any row to view profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredIcons.length === 0 && !isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              No photographers found for the current filters.
            </div>
          ) : (
            <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ICON</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead>Performance</TableHead>
                  <TableHead>Jobs</TableHead>
                  <TableHead>Earnings</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIcons.map((icon) => {
                  const displayName = icon.name || `${icon.first_name || ""} ${icon.last_name || ""}`.trim() || icon.email;
                  return (
                    <TableRow
                      key={icon.id}
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => handleRowClick(icon.id)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={icon.avatar_url || undefined} />
                            <AvatarFallback>{displayName.split(' ').map((n) => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium flex items-center gap-2">
                              {displayName}
                              {icon.rating_average ? (
                                <span className="flex items-center text-xs text-muted-foreground gap-1">
                                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                  {icon.rating_average.toFixed(1)}
                                </span>
                              ) : null}
                            </div>
                            <div className="text-sm text-muted-foreground">{icon.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1 text-sm">
                          {icon.phone && <div>{icon.phone}</div>}
                          <div className="text-muted-foreground">Member since {formatDate(icon.member_since)}</div>
                        </div>
                      </TableCell>
                      <TableCell>{formatLocation(icon.location)}</TableCell>
                      <TableCell>{getTierBadge(icon.tier)}</TableCell>
                      <TableCell>
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3 text-muted-foreground" />
                            {icon.response_rate_percent ?? 0}% response rate
                          </div>
                          <div className="text-muted-foreground text-xs">
                            Completion: {icon.completion_rate_percent ?? 0}%
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{icon.jobs_total}</div>
                          <div className="text-xs text-muted-foreground">{icon.jobs_disputes} disputes</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{formatCurrency(icon.monthly_earnings_cents)}</div>
                          <div className="text-xs text-muted-foreground">
                            Total: {formatCurrency(icon.total_earnings_cents)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(icon.status)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedIconId(icon.id);
                              }}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => handleEditClick(icon, e)}
                              disabled={isUpdating}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit ICON
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTierChange(icon.id, 'premium');
                              }}
                              disabled={isUpdating}
                            >
                              <Star className="h-4 w-4 mr-2" />
                              Upgrade to Premium
                            </DropdownMenuItem>
                            {icon.status === 'active' ? (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusChange(icon.id, 'suspended');
                                }}
                                className="text-red-600"
                                disabled={isUpdating}
                              >
                                <Ban className="h-4 w-4 mr-2" />
                                Suspend ICON
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusChange(icon.id, 'active');
                                }}
                                className="text-green-600"
                                disabled={isUpdating}
                              >
                                Activate ICON
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={(e) => handleDeleteClick(icon.id, e)}
                              className="text-red-600"
                              disabled={isDeleting}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete ICON
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {!isLoading && pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} icons
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={pagination.page === 1 || isLoading}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                    disabled={pagination.page >= pagination.totalPages || isLoading}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
            </>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the ICON and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIconToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}