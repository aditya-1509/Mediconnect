import axios from './axios';

export const login = async (credentials) => {
    const response = await axios.post('/auth/login', credentials);
    return response.data;
};

export const signup = async (userData) => {
    const response = await axios.post('/auth/signup', userData);
    return response.data;
};

export const updatePassword = async (passwordData) => {
    const response = await axios.put('/auth/update-password', passwordData);
    return response.data;
};

export const deleteAccount = async () => {
    const response = await axios.delete('/auth/delete-account');
    return response.data;
};
