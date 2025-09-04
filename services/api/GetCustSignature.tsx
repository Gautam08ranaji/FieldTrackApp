// services/getCustSignature.ts
import apiClient from "./axiosInstance";

interface GetCustSignatureParams {
  szAPIKey: string;
  szDeviceType: string;
  strUserId: string;
  TaskId: string;
}

export async function getCustSignature(paramsInput: GetCustSignatureParams) {
  const params = new URLSearchParams({
    szAPIKey: paramsInput.szAPIKey,
    szDeviceType: paramsInput.szDeviceType,
    strUserId: paramsInput.strUserId,
    TaskId: paramsInput.TaskId,
  });

  const { data } = await apiClient.post(
    "/GetCustSignature",
    params.toString(),
    { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
  );

  // console.log("RAW XML (actually JSON):", data);

  // If server returned a JSON object already:
  if (typeof data === "object") return data;

  // If server returned a JSON string
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
}
