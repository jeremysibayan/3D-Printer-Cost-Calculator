//Responsible for connecting frontend to backend for the cost-calculator
import api from "./api";

const authConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

