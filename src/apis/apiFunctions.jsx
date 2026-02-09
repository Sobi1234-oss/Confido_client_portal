import axiosInstance from './axiosInstance';

export const loginUser = async ({ username, password }) => {
 
  const res = await axiosInstance.get('/client_login', {
    params: {
      USER: username,
      PASSWORD: password,
    },
  });
  if (res.data?.status !== 'true') {
    throw new Error(res.data?.message || 'Invalid Credentials');
  }
  return res.data;
};

// Fetch client detail by tenant ID and client ID
export const fetchClientDetail = async (tenantId, clientId) => {
  console.log(`Fetching API for Tenant: ${tenantId}, Client: ${clientId}`);
  const res = await axiosInstance.get('/client_basic_detail', {
    params: {
      tenantid: tenantId,
      clientid: clientId,
    },
  });
  const data = res.data?.items ? res.data.items[0] : res.data;
  return data;
};

//  CLIENT SUBSCRIPTIONS
export const fetchClientSubscriptions = async (tenantId, clientId) => {
  const res = await axiosInstance.get('/client_subscription_list', {
    params: {
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
    },
  });

  return res.data || [];
};


// FETCH STUDENT LIST
export const fetchStudentList = async (tenantId, clientId) => {
  const res = await axiosInstance.get('/student_list', {
    params: {
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
    },
  });

  return res.data?.items || res.data || []; 
};

export const fetchCountries = async () => {
  const res = await axiosInstance.get('/countries');
  return res.data?.items || []; 
};


export const fetchComplaintList = async (tenantId, clientId) => {
  const res = await axiosInstance.get('/complaint_list', {
    params: {
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
    },
  });

  // Returns the array directly from res.data based on your JSON sample
  return res?.data || []; 
};



// FETCH Refer Contacts List
export const fetchReferContacts = async (tenantId, clientId) => {
    const res = await axiosInstance.get("/refer_new_contact", {
        params: { TENANT_ID: tenantId, CLIENT_ID: clientId }
    });
    return res.data  || [];
};


// GET Teacher Change Requests
export const fetchTeacherChangeRequests = async (tenantId, clientId) => {
    try {
        const res = await axiosInstance.get("/teacher_change_request", {
            params: { TENANT_ID: tenantId, CLIENT_ID: clientId }
        });
        // Since your response is a direct array of objects:
        return Array.isArray(res.data) ? res.data : (res.data?.items || []);
    } catch (error) {
        console.error("API Error:", error);
        return [];
    }
};


// FETCH SUBSCRIPTION BASIC DETAIL
export const fetchSubscriptionDetail = async (tenantId, subscriptionId) => {
  const res = await axiosInstance.get('/subscription_basic_detail', {
    params: {
      TENANT_ID: tenantId,
      SUBSCRIPTION_ID: subscriptionId,
    },
  });
  return res.data || []; // This returns the object with Teacher and Name
};


// GET - Fetch all requests
export const fetchTimeChangeRequests = async (tenantId, clientId) => {
    const res = await axiosInstance.get("/time_change_request", {
        params: { 
            TENANT_ID: tenantId, 
            CLIENT_ID: clientId 
        }
    });
    return res.data || []; 
};


export const fetchSessions = async (tenantId) => {
    const res = await axiosInstance.get("/sessions", {
        params: { TENANT_ID: tenantId }
    });
   
    return res.data.items || []; 
};

// FETCH Leave Applications
export const fetchLeaveApplications = async (tenantId, clientId) => {
    const res = await axiosInstance.get("/leave_application", {
        params: { 
            TENANT_ID: tenantId, 
            CLIENT_ID: clientId 
        }
    });
    // Returning items or data directly based on your response sample
    return res.data?.items || res.data || []; 
};


// CLIENT LEDGER
export const fetchClientLedger = async (tenantId, clientId) => {
  const res = await axiosInstance.get('/client_ledger', {
    params: {
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
    },
  });
 
  return res.data?.items || res.data || [];
};


// FETCH Receipts List
export const fetchReceipts = async (tenantId, clientId) => {
    const res = await axiosInstance.get('/receipt_list', {
        params: { TENANT_ID: tenantId, CLIENT_ID: clientId }
    });
    return res.data?.items || res.data || [];
};



export const fetchInvoices = async (tenantId, clientId) => {
    const res = await axiosInstance.get('/invoice_list', {
        params: { 
            TENANT_ID: tenantId, 
            CLIENT_ID: clientId,
            STATUS: 'CONFIRMED' 
        }
    });
    // Handling different possible response structures
    return res.data?.items || res.data || [];
};


/**
 * FETCH CLASS HISTORY
 */
export const fetchClassHistory = async (tenantId, subscriptionId, fromDate, toDate, page = 1, pageSize = 10) => {
    const res = await axiosInstance.get('/class_history', {
        params: {
            TENANT_ID: tenantId,
            SUBSCRIPTION_ID: subscriptionId,
            FROMDATE: fromDate,
            TODATE: toDate,
            PAGE_NO: page,    
            PAGE_SIZE: pageSize 
        },
    });
    const rawData = res.data;
    return {
        items: Array.isArray(rawData.data) ? rawData.data : [],
        total: rawData.total || 0,
        total_pages: rawData.total_pages || 0,
        current_page: rawData.page || 1
    };
};
// FETCH ATTENDANCE STATUS SUMMARY
export const fetchAttendanceSummary = async (tenantId, subscriptionId, fromDate, toDate) => {
    const res = await axiosInstance.get('/attendance_status_summary', {
        params: {
            TENANT_ID: tenantId,
            SUBSCRIPTION_ID: subscriptionId,
            FROMDATE: fromDate,
            TODATE: toDate,
        },
    });
    // Returns the direct array: [{"status":"Student Absent","Count":1}]
    return Array.isArray(res.data) ? res.data : res.data?.items || [];
};


//fetch latest evaluations
export const fetchEvaluations = async (tenantId, subscriptionId, offset = 0) => {
    try {
        const res = await axiosInstance.get('/latest_evaluations', {
            params: {
                TENANT_ID: tenantId,
                SUBSCRIPTION_ID: subscriptionId,
                offset,
                limit: 25,
            },
        });
        return res.data;
    } catch (error) {
        if (error.response?.status === 400) {
            return {
                items: [],
                hasMore: false,
                offset,
                limit: 25,
                count: 0,
            };
        }
        throw error;
    }
};


export const fetchStatesByCountry = async (countryId) => {
  if (!countryId) return [];

  const res = await axiosInstance.get(
    '/country_states',
    { params: { COUNTRY_ID: countryId } }
  );

  return res.data?.items || [];
};

//{----create apis--------------------------------------------------------------------------------------------------------------------}

export const createComplaint = async (payload) => {
  // Payload should include TENANT_ID, CLIENT_ID, TITLE, COMPLAINT_TYPE, COMPLAINT
  const res = await axiosInstance.post('/complaint_list', payload);
  return res.data;
};

// CREATE Refer Contact
export const createReferContact = async (data) => {
    // We use the data object directly in params to match your URL structure
    const res = await axiosInstance.post("/refer_new_contact", {}, {
        params: {
            NAME: data.NAME,
            EMAIL: data.EMAIL,
            CONTACT_NO: data.CONTACT_NO,
            DESCRIPTION: data.DESCRIPTION,
            TENANT_ID: data.TENANT_ID,
            CLIENT_ID: data.CLIENT_ID,
        }
    });
    return res.data;
};


// CREATE Teacher Change Request
export const createTeacherChangeRequest = async (data) => {
    const teacherIdRaw = data.CURRENT_TEACHER_STRING || "";
    const extractedId = teacherIdRaw.split(' - ')[0]?.trim() || "0";
    const res = await axiosInstance.post("/teacher_change_request", {}, {
        params: {
            TENANT_ID: data.TENANT_ID,
            CLIENT_ID: data.CLIENT_ID,
            DESCRIPTION: data.DESCRIPTION,
            SUBSCRIPTION_ID: data.SUBSCRIPTION_ID,
            NEW_TEACHER_ID: extractedId, 
            STATUS: 'PENDING'
        }
    });
    return res.data;
};


export const createTimeChangeRequest = async (data) => {
    const res = await axiosInstance.post("/time_change_request", {}, {
        params: {
            TENANT_ID: data.TENANT_ID,
            CLIENT_ID: data.CLIENT_ID,
            SUBSCRIPTION_ID: data.SUBSCRIPTION_ID,
            DESCRIPTION: data.DESCRIPTION,
            NEW_SESSION_ID: data.NEW_SESSION_ID,
            STATUS: 'PENDING' // Default status
        }
    });
    return res.data;
};

// CREATE Leave Application
export const createLeaveApplication = async (data) => {
    return await axiosInstance.post("/leave_application", {}, {
        params: {
            TENANT_ID: data.TENANT_ID,
            CLIENT_ID: data.CLIENT_ID,
            LEAVE_FOR_ALL: data.LEAVE_FOR_ALL,
            STUDENT_ID: data.STUDENT_ID, // Example: "129,130"
            FROMDATE: data.FROMDATE,
            TODATE: data.TODATE,
            DESCRIPTION: data.DESCRIPTION,
        },
        // This ensures commas stay as commas in the URL
        paramsSerializer: params => {
            return Object.entries(params)
                .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
                .join('&')
                .replace(/%2C/g, ','); 
        }
    });
};



// CREATE Receipt
export const createReceipt = async (data) => {
    // Note: Empty body {}, data passed via params for ORDS compatibility
    const res = await axiosInstance.post("/receipt_list", {}, {
        params: {
            TENANT_ID: data.TENANT_ID,
            CLIENT_ID: data.CLIENT_ID,
            RECEIPT_DATE: data.RECEIPT_DATE,
            TOTAL_AMOUNT: data.TOTAL_AMOUNT,
            PAYMENT_GATEWAY: data.PAYMENT_GATEWAY,
            DESCRIPTION: data.DESCRIPTION,
            STATUS: data.STATUS || 'PENDING'
        }
    });
    return res.data;
};


//{------update apis----------------------------------------------------------------------------------------------------------------}

export const updateClientProfile = async (profileData) => {
  if (!profileData.tenant_id || !profileData.client_id) {
    throw new Error("TENANT_ID and CLIENT_ID are required");
  }
  const payload = {
    TENANT_ID: profileData.tenant_id,
    CLIENT_ID: profileData.client_id,
    STATE: profileData.state || null,
    POSTAL_CODE: profileData.postal_code || null,
    COUNTRY: profileData.country || null,
    CITY: profileData.city || null,
    EMAIL: profileData.email || null,
  };
  
  const res = await axiosInstance.put(
    "/client_basic_detail",
    payload, 
    { headers: { "Content-Type": "application/json" } }
  );
  return res.data;
};


export const updateComplaint = async (complaintData) => {
  if (!complaintData.TENANT_ID || !complaintData.CLIENT_ID || !complaintData.COMPLAINT_ID) {
    throw new Error("TENANT_ID, CLIENT_ID, and COMPLAINT_ID are required");
  }

  // Ensure values are not undefined/null if the DB requires them
  const payload = {
    TENANT_ID: complaintData.TENANT_ID,
    CLIENT_ID: complaintData.CLIENT_ID,
    COMPLAINT_ID: complaintData.COMPLAINT_ID,
    TITLE: complaintData.TITLE || "",
    COMPLAINT_TYPE: complaintData.COMPLAINT_TYPE || "",
    COMPLAINT: complaintData.COMPLAINT || "",
    STATUS: complaintData.STATUS || "PENDING", 
  };

  // Switch to sending the payload in the body for a standard PUT
  const res = await axiosInstance.put("/complaint_list", payload);
  return res.data;
};

export const updateReferContact = async (data) => {
    // We send {} as the body to satisfy Oracle ORDS
    const res = await axiosInstance.put("/refer_new_contact", {}, { 
        params: {
            TENANT_ID: data.TENANT_ID,
            CLIENT_ID: data.CLIENT_ID,
            REFERENCE_ID: data.REFERENCE_ID,
            NAME: data.NAME,
            EMAIL: data.EMAIL,
            CONTACT_NO: data.CONTACT_NO,
            DESCRIPTION: data.DESCRIPTION,
            STATUS: data.STATUS || 'PENDING', 
            REFERENCE_TYPE: data.REFERENCE_TYPE || 'STUDENT' 
        }
    });
    return res.data;
};


// PUT - Update existing request
export const updateTimeChangeRequest = async (data) => {
    const res = await axiosInstance.put("/time_change_request", {}, {
        params: {
            TENANT_ID: data.TENANT_ID,
            CLIENT_ID: data.CLIENT_ID,
            ID: data.TIME_CHANGE_ID, // Mapped to ID in your API
            SUBSCRIPTION_ID: data.SUBSCRIPTION_ID,
            NEW_SESSION_ID: data.NEW_SESSION_ID,
            DAYS: data.DAYS || 3,
            DESCRIPTION: data.DESCRIPTION,
            STATUS: data.STATUS || 'Pending'
        }
    });
    return res.data;
};


// PUT - Update existing teacher change request
export const updateTeacherChangeRequest = async (data) => {
    const res = await axiosInstance.put("/teacher_change_request", {}, {
        params: {
            TENANT_ID: data.TENANT_ID,
            CLIENT_ID: data.CLIENT_ID,
            ID: data.ID, // Request ID
            NEW_TEACHER_ID: data.NEW_TEACHER_ID,
            DESCRIPTION: data.DESCRIPTION,
            STATUS: data.STATUS || 'PENDING'
        }
    });
    return res.data;
};


// UPDATE Leave Application
export const updateLeaveApplication = async (data) => {
    const res = await axiosInstance.put("/leave_application", {}, {
        params: {
            TENANT_ID: data.TENANT_ID,
            CLIENT_ID: data.CLIENT_ID,
            CR_LEAVE_ID: data.CR_LEAVE_ID, 
            STUDENT_ID: data.STUDENT_ID,
            FROMDATE: data.FROMDATE,
            TODATE: data.TODATE,
            DESCRIPTION: data.DESCRIPTION,
            STATUS: data.STATUS || 'Pending',
            LEAVE_FOR_ALL: 0
        }
    });
    return res.data;
};

// UPDATE Receipt
export const updateReceipt = async (data) => {
    // Helper to ensure date is in DD-MON-YYYY format if it's currently YYYY-MM-DD
    const formatDateForOracle = (dateStr) => {
        if (!dateStr || dateStr.includes('-') && dateStr.split('-')[0].length === 2) return dateStr;
        const date = new Date(dateStr);
        const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
        return `${String(date.getDate()).padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
    };

    const res = await axiosInstance.put("/receipt_list", {}, {
        params: {
            TENANT_ID: data.TENANT_ID,
            CLIENT_ID: data.CLIENT_ID,
            RECEIPT_ID: data.RECEIPT_ID,
            RECEIPT_DATE: formatDateForOracle(data.RECEIPT_DATE), // CRITICAL FIX
            TOTAL_AMOUNT: Number(data.TOTAL_AMOUNT), // Ensure it's a number
            PAYMENT_GATEWAY: data.PAYMENT_GATEWAY,
            DESCRIPTION: data.DESCRIPTION || '',
            STATUS: data.STATUS || 'PENDING'
        }
    });
    return res.data;
};