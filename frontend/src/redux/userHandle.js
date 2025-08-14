import axios from 'axios';
import {
  authRequest, authSuccess, authFailed, authError,
  stuffAdded, getDeleteSuccess, getRequest, getFailed, getError,
  productSuccess, productDetailsSuccess, getProductDetailsFailed, getProductsFailed,
  setFilteredProducts, getSearchFailed, sellerProductSuccess, getSellerProductsFailed,
  stuffUpdated, updateFailed, getCustomersListFailed, customersListSuccess,
  getSpecificProductsFailed, specificProductSuccess, updateCurrentUser
} from './userSlice';

// axios instance
const API = axios.create({
  baseURL: process.env.REACT_APP_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// helper for repetitive pattern
const handleRequest = async (dispatch, requestFn, successAction, failAction, loadingAction = getRequest) => {
  dispatch(loadingAction());
  try {
    const { data } = await requestFn();
    data.message ? dispatch(failAction(data.message)) : dispatch(successAction(data));
  } catch (error) {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    dispatch(getError(message));
  }
};

// Auth user
export const authUser = (fields, role, mode) => async (dispatch) => {
  dispatch(authRequest());
  try {
    const { data } = await API.post(`/${role}${mode}`, fields);
    data.role ? dispatch(authSuccess(data)) : dispatch(authFailed(data.message));
  } catch (error) {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    dispatch(authError(message));
  }
};

// Add new stuff
export const addStuff = (address, fields) => async (dispatch) => {
  dispatch(authRequest());
  try {
    const { data } = await API.post(`/${address}`, fields);
    data.message ? dispatch(authFailed(data.message)) : dispatch(stuffAdded());
  } catch (error) {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    dispatch(authError(message));
  }
};

// Update stuff
export const updateStuff = (fields, id, address) => async (dispatch) => {
  try {
    const { data } = await API.put(`/${address}/${id}`, fields);
    data.message ? dispatch(updateFailed(data.message)) : dispatch(stuffUpdated());
  } catch (error) {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    dispatch(getError(message));
  }
};

// Delete stuff
export const deleteStuff = (id, address) => async (dispatch) =>
  handleRequest(dispatch, 
    () => API.delete(`/${address}/${id}`),
    getDeleteSuccess,
    getFailed
  );

// Update customer
export const updateCustomer = (fields, id) => async (dispatch) => {
  dispatch(updateCurrentUser(fields));
  const newFields = { ...fields };
  delete newFields.token;
  try {
    await API.put(`/CustomerUpdate/${id}`, newFields);
    dispatch(stuffUpdated());
  } catch (error) {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    dispatch(getError(message));
  }
};

// Get products by seller
export const getProductsbySeller = (id) => async (dispatch) =>
  handleRequest(dispatch, 
    () => API.get(`/getSellerProducts/${id}`),
    sellerProductSuccess,
    getSellerProductsFailed
  );

// Get all products
export const getProducts = () => async (dispatch) =>
  handleRequest(dispatch,
    () => API.get(`/getProducts`),
    productSuccess,
    getProductsFailed
  );

// Get product details
export const getProductDetails = (id) => async (dispatch) =>
  handleRequest(dispatch,
    () => API.get(`/getProductDetail/${id}`),
    productDetailsSuccess,
    getProductDetailsFailed
  );

// Get customers list
export const getCustomers = (id, address) => async (dispatch) =>
  handleRequest(dispatch,
    () => API.get(`/${address}/${id}`),
    customersListSuccess,
    getCustomersListFailed
  );

// Get specific products
export const getSpecificProducts = (id, address) => async (dispatch) =>
  handleRequest(dispatch,
    () => API.get(`/${address}/${id}`),
    specificProductSuccess,
    getSpecificProductsFailed
  );

// Get searched products
export const getSearchedProducts = (address, key) => async (dispatch) =>
  handleRequest(dispatch,
    () => API.get(`/${address}/${key}`),
    setFilteredProducts,
    getSearchFailed
  );
