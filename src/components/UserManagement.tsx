import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { useForm } from "react-hook-form";
import { Search, Filter, MoreHorizontal, Mail, Phone, Ban, CheckCircle, Star, Eye, EyeOff, MessageSquare, Plus, User as UserIcon, Camera, Upload, X, Trash2, DollarSign, AlertCircle, Edit } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { useUsers, useCreateSimpleUser, useUpdateUser, useDeleteUser } from "../hooks/api/useUsers";
import { User as ApiUser, CreateSimpleUserRequest } from "../lib/api/users";
import { useNavigate } from "react-router-dom";
import { uploadImage } from "../lib/api/uploads";
import { LocationMapPicker } from "./LocationMapPicker";
import { processValidationErrors } from "../utils/validationErrors";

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

export function UserManagement() {
  const navigate = useNavigate();
  // Scope to simple users only
  const { users, isLoading, error, refetch, pagination } = useUsers({ role: 'simple' });
  const { createSimpleUser, isLoading: isCreatingSimple } = useCreateSimpleUser();
  const { updateUser, isLoading: isUpdating } = useUpdateUser();
  const { deleteUser, isLoading: isDeleting } = useDeleteUser();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10); // Default page size
  const isInitialMount = useRef(true);
  const previousSearchRef = useRef<string | undefined>(undefined);
  const previousStatusRef = useRef<string | undefined>(undefined);
  const previousRoleRef = useRef<string | undefined>(undefined);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<ApiUser | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  
  // Image upload state
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [tagsInput, setTagsInput] = useState("");
  const [badgesInput, setBadgesInput] = useState("");
  const [preferredCategoriesInput, setPreferredCategoriesInput] = useState("");
  const tagsInputRef = useRef<HTMLInputElement | null>(null);
  const badgesInputRef = useRef<HTMLInputElement | null>(null);
  const preferredCategoriesInputRef = useRef<HTMLInputElement | null>(null);
  const [countryCode, setCountryCode] = useState("+1");
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isEditDragOver, setIsEditDragOver] = useState(false);

  // Edit form state
  const editForm = useForm<CreateSimpleUserRequest>({
    mode: 'onChange',
    defaultValues: {
      role: 'simple',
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
        region: '',
        country: 'US',
      },
      total_bookings: 0,
      total_spent_cents: 0,
      ltv_cents: 0,
      avg_booking_value_cents: 0,
      cancellation_rate_percent: 0,
      rating_average: 0,
      rating_count: 0,
      balance_cents: 0,
    },
  });

  const [editTagsInput, setEditTagsInput] = useState("");
  const [editBadgesInput, setEditBadgesInput] = useState("");
  const [editPreferredCategoriesInput, setEditPreferredCategoriesInput] = useState("");
  const [editSelectedImage, setEditSelectedImage] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string | null>(null);
  const [editCountryCode, setEditCountryCode] = useState("+1");

  const editTagsInputRef = useRef<HTMLInputElement | null>(null);
  const editBadgesInputRef = useRef<HTMLInputElement | null>(null);
  const editPreferredCategoriesInputRef = useRef<HTMLInputElement | null>(null);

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

  // Form with react-hook-form
  const createForm = useForm<CreateSimpleUserRequest>({
    mode: 'onChange',
    defaultValues: {
      role: 'simple',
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
        region: '',
        country: 'US',
      },
      total_bookings: 0,
      total_spent_cents: 0,
      ltv_cents: 0,
      avg_booking_value_cents: 0,
      cancellation_rate_percent: 0,
      rating_average: 0,
      rating_count: 0,
      balance_cents: 0,
    },
  });

  const closeCreateDialog = () => {
    createForm.reset();
    setSelectedImage(null);
    setImagePreview(null);
    setCountryCode("+1");
    setShowCreatePassword(false);
    setIsDragOver(false);
    setIsCreateDialogOpen(false);
  };

  const handleEditDialogChange = (open: boolean, user?: ApiUser) => {
    setIsEditDialogOpen(open);
    if (open && user) {
      setUserToEdit(user);
      // Extract country code from phone if available
      const phone = user.phone || '';
      const phoneMatch = phone.match(/^\+(\d+)/);
      const extractedCode = phoneMatch ? `+${phoneMatch[1]}` : '+1';
      setEditCountryCode(extractedCode);
      
      // Extract phone number without country code
      const phoneWithoutCode = phone.replace(/^\+\d+\s*/, '');
      
      editForm.reset({
        role: 'simple',
        user_role: (user.user_role === 'user' ? 'user' : 'user') as 'user',
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        name: user.name || '',
        display_name: user.display_name || '',
        email: user.email || '',
        password: '', // Don't pre-fill password
        phone: phoneWithoutCode || '',
        status: user.status || 'active',
        verification_status: user.verification_status || 'verified',
        risk_level: user.risk_level || 'low',
        badges: user.badges || [],
        tags: user.tags || [],
        preferences: user.preferences || {
          preferred_categories: [],
          booking_frequency_per_month: 0,
          preferred_payment_method: {
            type: '',
            last4: '',
            card_type: '',
          },
        },
        location: {
          city: user.location?.city || '',
          state: user.location?.state || '',
          region: user.location?.region || '',
          country: user.location?.country || 'US',
        },
        total_bookings: user.total_bookings || 0,
        total_spent_cents: user.total_spent_cents || 0,
        ltv_cents: user.ltv_cents || 0,
        avg_booking_value_cents: user.avg_booking_value_cents || 0,
        cancellation_rate_percent: user.cancellation_rate_percent || 0,
        rating_average: user.rating_average || 0,
        rating_count: user.rating_count || 0,
        balance_cents: user.balance_cents || 0,
        member_since: user.member_since || '',
        last_active_at: user.last_active_at || '',
        last_booking_at: user.last_booking_at || '',
        risk_notes: user.risk_notes || '',
      });
      setEditTagsInput("");
      setEditBadgesInput("");
      setEditPreferredCategoriesInput("");
      setEditSelectedImage(null);
      setEditImagePreview(user.avatar_url || null);
    } else if (!open) {
      editForm.reset();
      setEditTagsInput("");
      setEditBadgesInput("");
      setEditPreferredCategoriesInput("");
      setEditSelectedImage(null);
      setEditImagePreview(null);
      setEditCountryCode("+1");
      setShowEditPassword(false);
      setIsEditDragOver(false);
      setUserToEdit(null);
    }
  };

  const closeEditDialog = () => handleEditDialogChange(false);

  // Helper function to build API parameters for refetch
  const buildRefetchParams = () => {
    const searchValue = debouncedSearchTerm.trim() || undefined;
    const statusValue = statusFilter !== "all" ? (statusFilter as 'active' | 'suspended' | 'pending') : undefined;
    
    return {
      role: 'simple' as const,
      search: searchValue,
      status: statusValue,
      page: currentPage,
      limit: pageSize,
    };
  };

  useEffect(() => {
    if (isCreateDialogOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isCreateDialogOpen]);

  // Debounce search term - waits 500ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500); // 500ms debounce delay

    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm]);

  // Fetch users when debounced search term, status, role, or page changes
  useEffect(() => {
    // Build API parameters
    const params = buildRefetchParams();
    
    // Skip the initial mount - let useUsers handle the initial fetch
    if (isInitialMount.current) {
      isInitialMount.current = false;
      previousSearchRef.current = params.search;
      previousStatusRef.current = params.status;
      previousRoleRef.current = params.role;
      // Sync currentPage with pagination from initial fetch if available
      if (pagination) {
        setCurrentPage(pagination.page);
      }
      return;
    }
    
    // Only refetch if any parameter actually changed
    const searchChanged = previousSearchRef.current !== params.search;
    const statusChanged = previousStatusRef.current !== params.status;
    const roleChanged = previousRoleRef.current !== params.role;
    
    if (searchChanged || statusChanged || roleChanged) {
      // Reset to page 1 when filters change
      previousSearchRef.current = params.search;
      previousStatusRef.current = params.status;
      previousRoleRef.current = params.role;
      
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
        search: params.search,
        status: params.status,
        role: 'simple',
        page: currentPage,
        limit: pageSize,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchTerm, statusFilter, roleFilter, currentPage]);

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

  // Filter users based on roleFilter and exclude deleted users
  const filteredUsers = users.filter((user) => {
    // Always exclude deleted users
    if (user.status === 'deleted') return false;
    
    // Apply role filter if not "all"
    if (roleFilter !== "all" && user.role !== roleFilter) return false;
    
    return true;
  });

  const handleStatusChange = async (userId: string, newStatus: 'active' | 'suspended' | 'pending') => {
    try {
      await updateUser(userId, { status: newStatus });
      const params = buildRefetchParams();
      refetch(params);
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleRowClick = (userId: string) => {
    navigate(`/users/${userId}`);
  };

  const handleDeleteClick = (userId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setUserToDelete(userId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;
    try {
      await deleteUser(userToDelete);
      setDeleteDialogOpen(false);
      setUserToDelete(null);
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

  const handleCreateUser = async (data: CreateSimpleUserRequest) => {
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

      // Prepare submission data - remove empty optional fields
      const submitData: CreateSimpleUserRequest = {
        role: 'simple',
        user_role: 'user',
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        password: data.password,
      };

      // Add optional fields only if they have values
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
      
      // Location
      if (data.location && (
        data.location.city || data.location.state || 
        data.location.country || data.location.latitude || data.location.longitude
      )) {
        submitData.location = {};
        if (data.location.city) submitData.location.city = data.location.city;
        if (data.location.state) submitData.location.state = data.location.state;
        if (data.location.country) submitData.location.country = data.location.country;
        if (data.location.latitude !== undefined) submitData.location.latitude = data.location.latitude;
        if (data.location.longitude !== undefined) submitData.location.longitude = data.location.longitude;
      }

      // Arrays
      if (data.badges && data.badges.length > 0) submitData.badges = data.badges;
      if (data.tags && data.tags.length > 0) submitData.tags = data.tags;

      // Preferences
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

      // Dates
      if (data.last_active_at) submitData.last_active_at = data.last_active_at;
      if (data.member_since) submitData.member_since = data.member_since;
      if (data.last_booking_at) submitData.last_booking_at = data.last_booking_at;

      // Numbers
      if (data.total_bookings !== undefined && data.total_bookings > 0) submitData.total_bookings = data.total_bookings;
      if (data.total_spent_cents !== undefined && data.total_spent_cents > 0) submitData.total_spent_cents = data.total_spent_cents;
      if (data.ltv_cents !== undefined && data.ltv_cents > 0) submitData.ltv_cents = data.ltv_cents;
      if (data.avg_booking_value_cents !== undefined && data.avg_booking_value_cents > 0) submitData.avg_booking_value_cents = data.avg_booking_value_cents;
      if (data.cancellation_rate_percent !== undefined && data.cancellation_rate_percent > 0) submitData.cancellation_rate_percent = data.cancellation_rate_percent;
      if (data.rating_average !== undefined && data.rating_average > 0) submitData.rating_average = data.rating_average;
      if (data.rating_count !== undefined && data.rating_count > 0) submitData.rating_count = data.rating_count;
      if (data.balance_cents !== undefined && data.balance_cents > 0) submitData.balance_cents = data.balance_cents;
      
      // Text
      if (data.risk_notes) submitData.risk_notes = data.risk_notes;
      
      await createSimpleUser(submitData);
      
      // Reset form
      createForm.reset();
      setSelectedImage(null);
      setImagePreview(null);
      setIsCreateDialogOpen(false);
      const params = buildRefetchParams();
      refetch(params);
    } catch (error: any) {
      // Process validation errors and set them on form fields
      const hasValidationErrors = processValidationErrors(error, createForm.setError);
      
      // If validation errors were processed, don't show toast (errors are on fields)
      // Otherwise, let the hook handle the error
      if (!hasValidationErrors) {
        // Error is handled by the hook
      }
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

  const handleUpdateUser = async (data: CreateSimpleUserRequest) => {
    if (!userToEdit) return;
    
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
        const fullPhone = `${editCountryCode} ${data.phone}`;
        submitData.phone = fullPhone;
      }
      if (avatarUrl) submitData.avatar_url = avatarUrl;
      if (data.status) submitData.status = data.status;
      if (data.verification_status) submitData.verification_status = data.verification_status;
      if (data.risk_level) submitData.risk_level = data.risk_level;
      
      if (data.location && (
        data.location.city || data.location.state || 
        data.location.country || data.location.latitude || data.location.longitude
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

      if (data.last_active_at) submitData.last_active_at = data.last_active_at;
      if (data.member_since) submitData.member_since = data.member_since;
      if (data.last_booking_at) submitData.last_booking_at = data.last_booking_at;

      if (data.total_bookings !== undefined && data.total_bookings > 0) submitData.total_bookings = data.total_bookings;
      if (data.total_spent_cents !== undefined && data.total_spent_cents > 0) submitData.total_spent_cents = data.total_spent_cents;
      if (data.ltv_cents !== undefined && data.ltv_cents > 0) submitData.ltv_cents = data.ltv_cents;
      if (data.avg_booking_value_cents !== undefined && data.avg_booking_value_cents > 0) submitData.avg_booking_value_cents = data.avg_booking_value_cents;
      if (data.cancellation_rate_percent !== undefined && data.cancellation_rate_percent > 0) submitData.cancellation_rate_percent = data.cancellation_rate_percent;
      if (data.rating_average !== undefined && data.rating_average > 0) submitData.rating_average = data.rating_average;
      if (data.rating_count !== undefined && data.rating_count > 0) submitData.rating_count = data.rating_count;
      if (data.balance_cents !== undefined && data.balance_cents > 0) submitData.balance_cents = data.balance_cents;
      
      if (data.risk_notes) submitData.risk_notes = data.risk_notes;
      
      await updateUser(userToEdit.id, submitData);
      closeEditDialog();
      const params = buildRefetchParams();
      refetch(params);
    } catch (error: any) {
      // Process validation errors and set them on form fields
      const hasValidationErrors = processValidationErrors(error, editForm.setError);
      
      // If validation errors were processed, don't show toast (errors are on fields)
      // Otherwise, let the hook handle the error
      if (!hasValidationErrors) {
        // Error is handled by the hook
      }
    }
  };

  const handleEditClick = (user: ApiUser, e: React.MouseEvent) => {
    e.stopPropagation();
    handleEditDialogChange(true, user);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>;
      case 'suspended':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Suspended</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getVerificationBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge variant="outline" className="text-green-600 border-green-600">✓ Verified</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-600">⏳ Pending</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="text-red-600 border-red-600">✗ Rejected</Badge>;
      case 'unverified':
        return <Badge variant="outline" className="text-gray-600 border-gray-600">Unverified</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    if (role === 'photographer') {
      return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">
        <Camera className="h-3 w-3 mr-1 inline" />
        Photographer
      </Badge>;
    }
    return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
      <UserIcon className="h-3 w-3 mr-1 inline" />
      User
    </Badge>;
  };

  const getRiskBadge = (risk: string | null) => {
    if (!risk) return <Badge variant="secondary">N/A</Badge>;
    switch (risk.toLowerCase()) {
      case 'low':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Low Risk</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Medium Risk</Badge>;
      case 'high':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">High Risk</Badge>;
      default:
        return <Badge variant="secondary">{risk}</Badge>;
    }
  };

  const renderStars = (rating: number | null, totalReviews: number) => {
    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating)) {
      return <span className="text-sm text-muted-foreground">No ratings</span>;
    }
    return (
      <div className="flex items-center gap-1">
        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
        <span className="text-sm font-medium">{numericRating.toFixed(1)}</span>
        <span className="text-xs text-muted-foreground">({totalReviews})</span>
      </div>
    );
  };

  const formatLocation = (location: ApiUser['location']) => {
    if (!location) return "N/A";
    const parts = [];
    if (location.city) parts.push(location.city);
    if (location.state) parts.push(location.state);
    if (location.country) parts.push(location.country);
    return parts.length > 0 ? parts.join(", ") : "N/A";
  };

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading && users.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading users...</div>
      </div>
    );
  }

  if (error && users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="text-red-600">Error loading users: {error}</div>
        <Button onClick={() => {
          const params = buildRefetchParams();
          refetch(params);
        }}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">User Management</h1>
          <p className="text-muted-foreground">Monitor and manage platform users</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add New User
        </Button>
        {isCreateDialogOpen && (
          <div className="fixed inset-0 z-50">
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.6)",
                backdropFilter: "blur(6px)",
              }}
              onClick={() => closeCreateDialog()}
            />
            <div className="relative z-10 flex items-center justify-center p-4">
              <div
                className="w-[80vw] max-w-screen-xl h-[80vh] bg-background border border-border shadow-2xl flex flex-col overflow-hidden"
                style={{ borderRadius: "18px" }}
              >
                <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b flex-shrink-0">
                  <h2 className="text-xl font-semibold">Create New Simple User</h2>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => closeCreateDialog()}
                  >
                    <X className="h-5 w-5" />
                    <span className="sr-only">Close</span>
                  </Button>
                </div>
                <div className="flex-1 overflow-hidden min-h-0">
                  <Form {...createForm}>
                    <form onSubmit={createForm.handleSubmit(handleCreateUser)} id="create-user-form" className=" flex flex-col">
                      <div style={{ height: '80vh', paddingBottom: '20px', paddingTop: '20px' }} className="overflow-y-auto px-6 py-6 space-y-12">
                      
                      {/* Basic Info Section */}
                      <div className="space-y-4">
                        <h2 className="text-lg font-semibold border-b pb-2">Basic Information</h2>
                        <div className="grid grid-cols-2 gap-4">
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
                          <FormDescription>Optional display name</FormDescription>
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={createForm.control}
                        name="email"
                        rules={{
                          required: "Email is required",
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "Invalid email address"
                          }
                        }}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email *</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="john.smith@email.com" {...field} />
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
                            message: "Password must be at least 8 characters"
                          }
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

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={createForm.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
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
                    </div>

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
                                  htmlFor="avatar"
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
                                    id="avatar"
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
                  <div className={`space-y-4`}>
                    <h2 className="text-lg font-semibold border-b pb-2" style={{marginTop:"25px"}}>Contact Information</h2>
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

                    <div className="space-y-4">
                      <h3 className="text-sm font-medium">Location</h3>
                      <div className="grid grid-cols-2 gap-4">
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
                            <FormDescription>
                              Click on the map to select the location. Latitude and longitude will be automatically set.
                            </FormDescription>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Preferences Section */}
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold border-b pb-2">Preferences</h2>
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
                            <FormDescription>Create badges individually with the plus icon</FormDescription>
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
                                onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                value={field.value || ''}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <div className="space-y-4">
                        <h4 className="text-sm font-medium">Preferred Payment Method</h4>
                        <div className="grid grid-cols-3 gap-4">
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
                  </div>

                  {/* Metrics Section */}
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold border-b pb-2">Metrics</h2>
                    <div className="grid grid-cols-2 gap-4">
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
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                value={field.value || ''}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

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
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                value={field.value || ''}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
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
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                value={field.value || ''}
                              />
                            </FormControl>
                            <FormDescription>Amount in cents</FormDescription>
                          </FormItem>
                        )}
                      />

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
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                value={field.value || ''}
                              />
                            </FormControl>
                            <FormDescription>Amount in cents</FormDescription>
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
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
                                min={0}
                                {...field}
                                onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                value={field.value || ''}
                              />
                            </FormControl>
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
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                value={field.value || ''}
                              />
                            </FormControl>
                            <FormDescription>Amount in cents</FormDescription>
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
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
                                min={0}
                                {...field}
                                onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                value={field.value || ''}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={createForm.control}
                        name="rating_count"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rating Count</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min={0}
                                {...field}
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                value={field.value || ''}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Additional Information Section */}
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold border-b pb-2">Additional Information</h2>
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
                              onChange={(e) => field.onChange(e.target.value ? e.target.value : undefined)}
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
                            <Textarea
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                    </form>
                  </Form>
                </div>
                <div className="flex items-center justify-end gap-3 px-6 pb-6 pt-4 border-t flex-shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => closeCreateDialog()}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    form="create-user-form"
                    disabled={isCreatingSimple || isUploadingImage}
                  >
                    {isUploadingImage ? "Uploading Image..." : isCreatingSimple ? "Creating..." : "Create User"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
        {isEditDialogOpen && userToEdit && (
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
                className="w-[80vw] max-w-screen-xl h-[80vh] bg-background border border-border shadow-2xl flex flex-col overflow-hidden"
                style={{ borderRadius: "18px" }}
              >
                <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b flex-shrink-0">
                  <h2 className="text-xl font-semibold">Edit User</h2>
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
                <div className="flex-1 overflow-hidden min-h-0">
                  <Form {...editForm}>
                    <form onSubmit={editForm.handleSubmit(handleUpdateUser)} id="edit-user-form" className="flex flex-col">
                      <div style={{ height: '80vh', paddingBottom: '20px', paddingTop: '20px' }} className="overflow-y-auto px-6 py-6 space-y-12">
                        {/* Basic Info Section */}
                        <div className="space-y-4">
                          <h2 className="text-lg font-semibold border-b pb-2">Basic Information</h2>
                          <div className="grid grid-cols-2 gap-4">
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
                              </FormItem>
                            )}
                          />
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="email"
                              rules={{
                                required: "Email is required",
                                pattern: {
                                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                  message: "Invalid email address"
                                }
                              }}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Email *</FormLabel>
                                  <FormControl>
                                    <Input type="email" placeholder="john.smith@email.com" {...field} />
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
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="status"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Status</FormLabel>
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
                          </div>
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
                                        htmlFor="edit-avatar"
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
                                          id="edit-avatar"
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
                          <h2 className="text-lg font-semibold border-b pb-2">Contact Information</h2>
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
                                      maxLength={14}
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
                          <div className="space-y-4">
                            <h3 className="text-sm font-medium">Location</h3>
                            <div className="grid grid-cols-2 gap-4">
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
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        {/* Additional Information */}
                        <div className="space-y-4">
                          <h2 className="text-lg font-semibold border-b pb-2">Additional Information</h2>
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
                    </form>
                  </Form>
                </div>
                <div className="flex items-center justify-end gap-3 px-6 pb-6 pt-4 border-t flex-shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeEditDialog}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    form="edit-user-form"
                    disabled={isUpdating || isUploadingImage}
                  >
                    {isUploadingImage ? "Uploading Image..." : isUpdating ? "Updating..." : "Update User"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      {(() => {
        // Filter to only simple users and exclude deleted users (from current page)
        const simpleUsers = users.filter(u => u.role === 'simple' && u.status !== 'deleted');
        // Use pagination total if available, otherwise use current page count
        const totalUsers = pagination?.total ?? simpleUsers.length;
        const activeUsers = simpleUsers.filter(u => u.status === 'active').length;
        
        // Calculate average rating
        const ratings = simpleUsers
          .map(u => u.rating_average)
          .filter(r => r !== null && r !== undefined && Number.isFinite(Number(r)))
          .map(r => Number(r));
        const avgRating = ratings.length > 0 
          ? (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1)
          : '0.0';
        
        // Calculate total revenue (sum of total_spent_cents)
        const totalRevenueCents = simpleUsers.reduce((sum, u) => sum + (u.total_spent_cents || 0), 0);
        const totalRevenue = (totalRevenueCents / 100).toLocaleString('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        });
        
        // Count high risk users
        const highRiskUsers = simpleUsers.filter(u => u.risk_level?.toLowerCase() === 'high').length;
        
        return (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                    <p className="text-2xl font-bold">{totalUsers}</p>
                  </div>
                  <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-sm">{totalUsers}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Users</p>
                    <p className="text-2xl font-bold">{activeUsers}</p>
                  </div>
                  <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Avg Rating</p>
                    <p className="text-2xl font-bold">{avgRating}</p>
                  </div>
                  <Star className="h-8 w-8 text-yellow-500 fill-yellow-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                    <p className="text-2xl font-bold">{totalRevenue}</p>
                  </div>
                  <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                    <DollarSign className="h-4 w-4 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">High Risk</p>
                    <p className="text-2xl font-bold">{highRiskUsers}</p>
                  </div>
                  <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      })()}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search users by name, email, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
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

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Users {!isLoading && pagination ? `(${pagination.total})` : filteredUsers.length > 0 ? `(${filteredUsers.length})` : ''} - Click any row to view profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredUsers.length === 0 && !isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              No users found matching your filters.
            </div>
          ) : (
            <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Join Date</TableHead>
                  <TableHead>Bookings</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Risk Level</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow 
                    key={user.id} 
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handleRowClick(user.id)}
                  >
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {user.name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email}
                        </div>
                        <div className="text-sm text-muted-foreground">{user.email}</div>
                        <div className="flex items-center gap-2 mt-1">
                          {getVerificationBadge(user.verification_status)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-3 w-3" />
                          <span className="truncate">{user.email}</span>
                        </div>
                        {user.phone && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-3 w-3" />
                            {user.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{formatLocation(user.location)}</TableCell>
                    <TableCell>
                      <div>
                        <div className="text-sm">{formatDate(user.member_since)}</div>
                        {user.last_active_at && (
                          <div className="text-xs text-muted-foreground">
                            Last: {formatDate(user.last_active_at)}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{user.total_bookings}</div>
                        {user.cancellation_rate_percent !== null && Number.isFinite(Number(user.cancellation_rate_percent)) && (
                          <div className="text-xs text-muted-foreground">
                            {Number(user.cancellation_rate_percent).toFixed(1)}% cancel rate
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{formatCurrency(user.total_spent_cents)}</div>
                        <div className="text-xs text-muted-foreground">
                          LTV: {formatCurrency(user.ltv_cents)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{renderStars(user.rating_average, user.rating_count)}</TableCell>
                    <TableCell>{getRiskBadge(user.risk_level)}</TableCell>
                    <TableCell>{getStatusBadge(user.status)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation();
                            handleRowClick(user.id);
                          }}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => handleEditClick(user, e)}
                            disabled={isUpdating}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit User
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Send Message
                          </DropdownMenuItem>
                          {user.status === 'active' ? (
                            <DropdownMenuItem 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusChange(user.id, 'suspended');
                              }}
                              className="text-red-600"
                              disabled={isUpdating}
                            >
                              <Ban className="h-4 w-4 mr-2" />
                              Suspend User
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusChange(user.id, 'active');
                              }}
                              className="text-green-600"
                              disabled={isUpdating}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Activate User
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={(e) => handleDeleteClick(user.id, e)}
                            className="text-red-600"
                            disabled={isDeleting}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {!isLoading && pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} users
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
              This action cannot be undone. This will permanently delete the user and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setUserToDelete(null)}>Cancel</AlertDialogCancel>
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
