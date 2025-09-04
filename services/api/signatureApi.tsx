// signatureApi.ts
import qs from "qs";
import apiClient from "./axiosInstance";

interface GenerateSignatureParams {
  szAPIKey: string;
  szDeviceType: string;
  strUserId: number;
  TaskId: number;
  strbyte: string;
  extension: string;
}

export const generateSignature = async (params: GenerateSignatureParams) => {
  const formData = qs.stringify({
    szAPIKey: params.szAPIKey,
    szDeviceType: params.szDeviceType,
    strUserId: params.strUserId,
    TaskId: params.TaskId,
    strbyte: params.strbyte,
    extension: params.extension,
  });

  const response = await apiClient.post("/GenerateSignature", formData);

  return response.data; // XML string
};
