import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import * as api from './apiFunctions';
import useAuthStore from '../store/authStore';
import { fetchTenantConfig } from './configApi';
import { fetchMobileAppConfig } from './mobileAppConfigApi';
import useMobileAppConfigStore from '../store/mobileAppConfigStore';
export const useTenantConfigQuery = (tenantId) => {
  return useQuery({
    queryKey: ['tenantConfig', tenantId],
    queryFn: () => fetchTenantConfig(tenantId),
    enabled: !!tenantId, 
    staleTime: Infinity, 
    retry: 1,
  });
};
export const useMobileAppConfigQuery = () => {
  const setConfig = useMobileAppConfigStore((state) => state.setConfig);
  
  const query = useQuery({
    queryKey: ['mobileAppConfig'],
    queryFn: fetchMobileAppConfig,
    staleTime: Infinity, 
    gcTime: Infinity, // Keep in cache
    retry: 1,
  });

  useEffect(() => {
    if (query.data) {
      setConfig(query.data);
    }
  }, [query.data, setConfig]);

  return query;
};
// GET Profile Hook
export const useClientProfileQuery = () => {
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);

    return useQuery({
        queryKey: ['clientProfile', tenantId, clientId],
        queryFn: async () => {
            const response = await api.fetchClientDetail(tenantId, clientId);
            console.log(" Client Profile API Response:", response); 
            return response;
        },
        enabled: !!tenantId && !!clientId,
        staleTime: 1000 * 60 * 5, 
    });
};

// CLIENT SUBSCRIPTIONS
export const useClientSubscriptionsQuery = () => {
  const tenantId = useAuthStore((state) => state.user?.tenant_id);
  const clientId = useAuthStore((state) => state.user?.client_id);

  return useQuery({
    queryKey: ['clientSubscriptions', tenantId, clientId],
    queryFn: async () => {
        const response = await api.fetchClientSubscriptions(tenantId, clientId);
        console.log(" Client Subscriptions API Response:", response); 
        return response;
    },
    enabled: !!tenantId && !!clientId,
    staleTime: 1000 * 60 * 5,
  });
};

// CLIENT LEDGER HOOK
export const useClientLedgerQuery = () => {
  const tenantId = useAuthStore((state) => state.user?.tenant_id);
  const clientId = useAuthStore((state) => state.user?.client_id);

  return useQuery({
    queryKey: ['clientLedger', tenantId, clientId],
    queryFn: async () => {
      const response = await api.fetchClientLedger(tenantId, clientId);
      console.log(" Client Ledger API Response:", response); 
      return response;
    },
    enabled: !!tenantId && !!clientId,
    staleTime: 1000 * 60 * 5,
  });
};

// STUDENT LIST HOOK
export const useStudentListQuery = () => {
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);

    return useQuery({
        queryKey: ['studentList', tenantId, clientId],
        queryFn: () => api.fetchStudentList(tenantId, clientId),
        enabled: !!tenantId && !!clientId, 
        staleTime: 1000 * 60 * 5, 
    });
};

// COMPLAINT LIST HOOK
export const useComplaintListQuery = () => {
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);

    return useQuery({
        queryKey: ['complaintList', tenantId, clientId],
        queryFn: () => api.fetchComplaintList(tenantId, clientId),
        enabled: !!tenantId && !!clientId, 
        staleTime: 1000 * 60 * 5, 
    });
};

export const useSubscriptionDetailQuery = (tenantId, subscriptionId) => {
  return useQuery({
    queryKey: ['subscriptionDetail', tenantId, subscriptionId],
    queryFn: () => api.fetchSubscriptionDetail(tenantId, subscriptionId),
    enabled: !!tenantId && !!subscriptionId,
  });
};


//get countries api
export const useCountriesQuery = () => {
  return useQuery({
    queryKey: ['countries'],
    queryFn: api.fetchCountries,
    staleTime: Infinity, 
  });
};


//get states by country api
export const useStatesQuery = (countryId) => {
  return useQuery({
    queryKey: ['states', countryId],
    queryFn: () => api.fetchStatesByCountry(countryId),
    enabled: !!countryId,
    staleTime: Infinity,
  });
};

export const useReferContactsQuery = () => {
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);
    return useQuery({
        queryKey: ['referContacts', tenantId, clientId],
        queryFn: () => api.fetchReferContacts(tenantId, clientId),
        enabled: !!tenantId && !!clientId,
    });
};

export const useTeacherChangeQuery = () => {
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);

    return useQuery({
        queryKey: ['teacherChangeRequests', tenantId, clientId],
        queryFn: () => api.fetchTeacherChangeRequests(tenantId, clientId),
        enabled: !!tenantId && !!clientId,
    });
};


export const useTimeChangeQuery = () => {
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);
    
    return useQuery({
        queryKey: ['timeChangeRequests', tenantId, clientId],
       
        queryFn: () => api.fetchTimeChangeRequests(tenantId, clientId), 
        enabled: !!tenantId && !!clientId,
    });
};

export const useSessionsQuery = (tenantId) => {
    return useQuery({
        queryKey: ['sessions', tenantId],
        queryFn: () => api.fetchSessions(tenantId),
        enabled: !!tenantId,
    });
};


export const useLeaveApplicationsQuery = () => {
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);
    
    return useQuery({
        queryKey: ['leaveApplications', tenantId, clientId],
        queryFn: () => api.fetchLeaveApplications(tenantId, clientId),
        enabled: !!tenantId && !!clientId,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};


//{------create queries---------------------------------------------------------------------------------------------------------}
export const useCreateComplaintMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createComplaint,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaintList"] });
    },
  });
};

export const useReceiptsQuery = () => {
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);

    return useQuery({
        queryKey: ['receipts', tenantId, clientId],
        queryFn: () => api.fetchReceipts(tenantId, clientId),
        enabled: !!tenantId && !!clientId,
    });
};


export const useInvoicesQuery = () => {
    const tenantId = useAuthStore((state) => state.user?.tenant_id);
    const clientId = useAuthStore((state) => state.user?.client_id);

    return useQuery({
        queryKey: ['invoices', tenantId, clientId],
        queryFn: () => api.fetchInvoices(tenantId, clientId),
        enabled: !!tenantId && !!clientId,
    });
};


export const useClassHistoryQuery = (subscriptionId, fromDate, toDate, page, pageSize) => {
    const { user } = useAuthStore();

    return useQuery({
        // PAGE and PAGESIZE in queryKey are essential for dynamic loading
        queryKey: ['classHistory', subscriptionId, fromDate, toDate, page, pageSize],
        queryFn: () => api.fetchClassHistory(
            user?.tenant_id,
            subscriptionId,
            fromDate,
            toDate,
            page,
            pageSize
        ),
        enabled: !!subscriptionId && !!user?.tenant_id,
        keepPreviousData: true // This prevents the table from flickering/disappearing while loading page 2
    });
};
export const useAttendanceSummaryQuery = (subscriptionId, fromDate, toDate) => {
    const { user } = useAuthStore();

    return useQuery({
        queryKey: ['attendanceSummary', subscriptionId, fromDate, toDate],
        queryFn: () =>
            api.fetchAttendanceSummary(
                user?.tenant_id,
                subscriptionId,
                fromDate,
                toDate
            ),
        enabled:
            !!subscriptionId &&
            !!user?.tenant_id &&
            !!fromDate &&
            !!toDate,
    });
};


import { useInfiniteQuery } from '@tanstack/react-query';

export const useEvaluationsInfiniteQuery = (subscriptionId) => {
    const { user } = useAuthStore();
    
    return useInfiniteQuery({
        queryKey: ['evaluations', subscriptionId],
        queryFn: ({ pageParam = 0 }) => 
            api.fetchEvaluations(user?.tenant_id, subscriptionId, pageParam),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => {
            // If hasMore is true, the next offset is the current offset + limit
            if (lastPage.hasMore) {
                return lastPage.offset + lastPage.limit;
            }
            return undefined; // Stop fetching if no more items
        },
        enabled: !!subscriptionId && !!user?.tenant_id,
    });
};
//{-----update -------------------------------------------------------------------------------------------------------------}

