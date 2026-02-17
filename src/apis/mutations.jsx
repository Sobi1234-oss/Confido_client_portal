import { useMutation,useQueryClient } from '@tanstack/react-query'
import { loginUser } from './apiFunctions'
import useAuthStore from '../store/authStore'
import { updateClientProfile } from "./apiFunctions";
import * as api from './apiFunctions';

export const useLoginMutation = () => {
  const setUser = useAuthStore((state) => state.setUser)
  return useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      console.log(' Login success:', data)
      setUser({
        id: data.id,
        user_name: data.user_name,
        tenant_id: data.tenant_id,
        client_id: data.client_id,
        first_name: data.first_name,
        status: data.status,
      })
    },
    onError: (error) => {
      console.error(' Login failed:', error.message)
    },
  })
}


export const useUpdateClientMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateClientProfile,
    onSuccess: () => {
      
      queryClient.invalidateQueries({ queryKey: ["clientProfile"] });
    },
    onError: (error) => {
      console.error("Update failed:", error.message);
    },
  });
};

// Mutation to Update Complaint
export const useUpdateComplaintMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        // Now 'api' is defined, so api.updateComplaint will work
        mutationFn: (payload) => api.updateComplaint(payload),
        onSuccess: () => {
            // Refreshes the table after a successful update
            queryClient.invalidateQueries({ queryKey: ["complaintList"] });
        },
        onError: (error) => {
            console.error("Update failed:", error.message);
        },
    });
};

export const useCreateReferContactMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: api.createReferContact,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["referContacts"] }),
    });
};

export const useUpdateReferContactMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: api.updateReferContact,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["referContacts"] }),
    });
};

// mutations.jsx

export const useCreateTeacherChangeMutation = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: api.createTeacherChangeRequest,
        onSuccess: () => {
          
            queryClient.invalidateQueries({ queryKey: ["teacherChangeRequests"] });
        },
        onError: (error) => {
            const serverMsg = error.response?.data?.message || error.message;
            console.error("Mutation Error:", serverMsg);
        }
    });
};


export const useTimeChangeMutations = () => {
    const queryClient = useQueryClient();

    const createMutation = useMutation({
        mutationFn: (payload) => api.createTimeChangeRequest(payload),
        onSuccess: () => {
            // Ensure this key matches useTimeChangeQuery exactly
            queryClient.invalidateQueries({ queryKey: ['timeChangeRequests'] });
        },
    });

    const updateMutation = useMutation({
        mutationFn: (payload) => api.updateTimeChangeRequest(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['timeChangeRequests'] });
        },
        onError: (error) => {
            console.error("Mutation Failed:", error.message);
        }
    });

    return { createMutation, updateMutation };
};

export const useCreateLeaveMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: api.createLeaveApplication, // calls the function you provided at the top
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["leaveApplications"] });
        }
    });
};

// Mutation for Leave Applications
export const useUpdateLeaveMutation = () => {
    const queryClient = useQueryClient();
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);

    return useMutation({
        mutationFn: (payload) => api.updateLeaveApplication(payload),
        onSuccess: async () => {
    await queryClient.invalidateQueries({
        queryKey: ['leaveApplications', tenantId, clientId],
    });

    await queryClient.refetchQueries({
        queryKey: ['leaveApplications', tenantId, clientId],
    });
        },
        onError: (error) => {
            console.error("Leave Update failed:", error.message);
        },
    });
};


export const useUpdateTeacherChangeMutation = () => {
    const queryClient = useQueryClient();
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);

    return useMutation({
        mutationFn: (payload) => api.updateTeacherChangeRequest(payload),
        onSuccess: () => {
            // Invalidate and refetch the list to show updated data in table
            queryClient.invalidateQueries({
                queryKey: ['teacherChangeRequests', tenantId, clientId],
            });
        },
        onError: (error) => {
            console.error("Teacher Change Update failed:", error.message);
        },
    });
};


// Mutation to Create Receipt
export const useCreateReceiptMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => api.createReceipt(payload),
        onSuccess: () => {
            // Refreshes the receipts list after successful creation
            queryClient.invalidateQueries({ queryKey: ["receipts"] });
        },
        onError: (error) => {
            console.error("Creation failed:", error.message);
        },
    });
};

// Mutation to Update Receipt
export const useUpdateReceiptMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => api.updateReceipt(payload),
        onSuccess: () => {
            // Refreshes the receipts list after successful update
            queryClient.invalidateQueries({ queryKey: ["receipts"] });
        },
        onError: (error) => {
            console.error("Update failed:", error.message);
        },
    });
};
