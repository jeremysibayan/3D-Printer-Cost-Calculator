//Responsilble for connecting frontend to backend for saved builds
import api from "./api";

const authConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

//Grab the list of saved builds from the backend
export const getSavedBuilds = async () => {
  const response = await api.get("/api/saved-builds", authConfig());
  return response.data;
};
//Save a build to this list 
export const createSavedBuild = async (buildData) => {
  const response = await api.post("/api/saved-builds", buildData, authConfig());
  return response.data;
};
//Grab a specific saved build from the backend
export const getSavedBuild = async (savedBuildId) => {
  const response = await api.get(`/api/saved-builds/${savedBuildId}`, authConfig());
  return response.data;
};
//Update a specific saved build from teh backend
export const updateSavedBuild = async (savedBuildId, buildData) => {
  const response = await api.put(`/api/saved-builds/${savedBuildId}`, buildData, authConfig());
  return response.data;
};
//Load a saved build and update its usage information
export const loadSavedBuild = async (savedBuildId) => {
  const response = await api.post(`/api/saved-builds/${savedBuildId}/load`, {}, authConfig());
  return response.data;
}
//Delete a saved build from the backend
export const deleteSavedBuild = async (savedBuildId) => {
  const response = await api.delete(`/api/saved-builds/${savedBuildId}`,authConfig());
  return response.data;
};