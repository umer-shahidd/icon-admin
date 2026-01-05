import { useState, useEffect, useCallback } from 'react';
import { usersService, CreatePhotographerRequest, CreateSimpleUserRequest, UpdateUserRequest, User, UsersListResponse, GetUsersParams } from '../../lib/api/users';
import { toast } from 'sonner';

interface UseUsersOptions {
  role?: GetUsersParams['role'];
  search?: string;
  autoFetch?: boolean;
}

// Get Users List Hook
export const useUsers = (options: UseUsersOptions = {}) => {
  const { role, autoFetch = true } = options;
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<UsersListResponse['pagination'] | null>(null);

  const fetchUsers = useCallback(async (overrideParams?: GetUsersParams) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await usersService.getUsers({
        role,
        ...overrideParams, // overrideParams will override role and search if provided
      });
      setUsers(response.users);
      setPagination(response.pagination);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch users. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [role]); // Only depend on role, search will come from overrideParams

  useEffect(() => {
    if (autoFetch) {
      fetchUsers();
    }
  }, [autoFetch, fetchUsers]);

  return { users, pagination, isLoading, error, refetch: fetchUsers };
};

// Get Single User Hook
export const useUser = (userId: string | null) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = async () => {
    if (!userId) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const response = await usersService.getUserById(userId);
      setUser(response);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to fetch user. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [userId]);

  return { user, isLoading, error, refetch: fetchUser };
};

// Create Simple User Hook
export const useCreateSimpleUser = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createSimpleUser = async (data: CreateSimpleUserRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await usersService.createSimpleUser(data);
      toast.success('User created successfully!');
      return response;
    } catch (err: any) {
      const errorData = err?.response?.data;
      // Check if this is a validation error - if so, don't show toast (component will handle it)
      const isValidationError = errorData?.message === 'Validation failed' && errorData?.details;
      
      const errorMessage = errorData?.message || errorData?.error || err.message || 'Failed to create user. Please try again.';
      setError(errorMessage);
      
      // Only show toast if it's not a validation error (component will show field errors instead)
      if (!isValidationError) {
        toast.error(errorMessage);
      }
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { createSimpleUser, isLoading, error };
};

// Create Photographer Hook
export const useCreatePhotographer = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createPhotographer = async (data: CreatePhotographerRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await usersService.createPhotographer(data);
      toast.success('Photographer created successfully!');
      return response;
    } catch (err: any) {
      const errorData = err?.response?.data;
      // Check if this is a validation error - if so, don't show toast (component will handle it)
      const isValidationError = errorData?.message === 'Validation failed' && errorData?.details;
      
      const errorMessage = errorData?.message || errorData?.error || err.message || 'Failed to create photographer. Please try again.';
      setError(errorMessage);
      
      // Only show toast if it's not a validation error (component will show field errors instead)
      if (!isValidationError) {
        toast.error(errorMessage);
      }
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { createPhotographer, isLoading, error };
};

// Update User Hook
export const useUpdateUser = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateUser = async (userId: string, data: UpdateUserRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await usersService.updateUser(userId, data);
      toast.success('User updated successfully!');
      return response;
    } catch (err: any) {
      const errorData = err?.response?.data;
      // Check if this is a validation error - if so, don't show toast (component will handle it)
      const isValidationError = errorData?.message === 'Validation failed' && errorData?.details;
      
      const errorMessage = errorData?.message || errorData?.error || err.message || 'Failed to update user. Please try again.';
      setError(errorMessage);
      
      // Only show toast if it's not a validation error (component will show field errors instead)
      if (!isValidationError) {
        toast.error(errorMessage);
      }
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { updateUser, isLoading, error };
};

// Delete User Hook
export const useDeleteUser = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteUser = async (userId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      await usersService.deleteUser(userId);
      toast.success('User deleted successfully!');
      return;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to delete user. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { deleteUser, isLoading, error };
};

