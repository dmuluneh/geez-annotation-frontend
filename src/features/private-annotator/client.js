import axios from "axios";

const buildPrivateAnnotatorClient = (baseURL) => {
  const config = {
    baseURL: baseURL,
    useAuth: false,
    validateStatus: (status) => 200 <= status < 300,
  };
  const client = axios.create(config);
  return client;
};

const testingURL = "http://localhost:8000/api";
const deploymentURL = "https://geez-annotation-backend.onrender.com/api"; // Replace with your Render URL after deployment
const testing = false;

export const client = buildPrivateAnnotatorClient(
  testing ? testingURL : deploymentURL
);
