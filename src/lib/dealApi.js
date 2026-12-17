const API_BASE = 'https://propertytick-backend.onrender.com/api/v1';

const getAuthHeaders = () => {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token') || localStorage.getItem('Property_token')
      : '';
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
};git commit -m "Add deal verification flow for sale and rent deals"

// ---------- SALE DEAL APIs ----------
export const initiateDeal = async (dealData) => {
  try {
    const res = await fetch(`${API_BASE}/deals/initiate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(dealData),
    });
    return await res.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const verifyDealOtp = async (dealId, otp, party) => {
  try {
    const res = await fetch(`${API_BASE}/deals/${dealId}/verify-otp`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ otp, party }),
    });
    return await res.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const verifyDealAadhaar = async (dealId, party, aadhaarNumber, otp) => {
  try {
    const res = await fetch(`${API_BASE}/deals/${dealId}/verify-aadhaar`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ party, aadhaarNumber, otp }),
    });
    return await res.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const uploadDealDocuments = async (dealId, type, filesArray) => {
  try {
    const res = await fetch(`${API_BASE}/deals/${dealId}/upload-documents`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ type, files: filesArray }),
    });
    return await res.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// ---------- RENT DEAL APIs ----------
export const initiateRentDeal = async (dealData) => {
  try {
    const res = await fetch(`${API_BASE}/rent-deals/initiate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(dealData),
    });
    return await res.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const verifyRentDealOtp = async (dealId, otp, party) => {
  try {
    const res = await fetch(`${API_BASE}/rent-deals/${dealId}/verify-otp`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ otp, party }),
    });
    return await res.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const uploadRentDealDocuments = async (dealId, filesArray) => {
  try {
    const res = await fetch(`${API_BASE}/rent-deals/${dealId}/upload-documents`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ files: filesArray }),
    });
    return await res.json();
  } catch (error) {
    return { success: false, message: error.message };
  }
};