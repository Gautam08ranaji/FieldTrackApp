import apiClient from "./axiosInstance";

export async function updateTaskStatus(params: {
  szAPIKey: string;
  szDeviceType: string;
  UserId: number;
  TaskId: number;
  statusId: number;
  statusReasonId: number;
  strRemarks: string;
}) {
  const url = "/UpdateTaskStatus";

  const formData = new URLSearchParams({
    szAPIKey: params.szAPIKey,
    szDeviceType: params.szDeviceType,
    UserId: params.UserId.toString(),
    TaskId: params.TaskId.toString(),
    statusId: params.statusId.toString(),
    statusReasonId: params.statusReasonId.toString(),
    strRemarks: params.strRemarks,
  }).toString();

  const response = await apiClient.post(url, formData, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  return response.data;
}
