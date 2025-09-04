import apiClient from "@/services/api/axiosInstance";

export const taskClose = async ({
  szAPIKey,
  szDeviceType,
  UserId,
  TaskId,
  Remarks,
}: {
  szAPIKey: string;
  szDeviceType: string;
  UserId: number;
  TaskId: number | string;
  Remarks: string;
}) => {
  const body = new URLSearchParams({
    szAPIKey,
    szDeviceType,
    UserId: String(UserId),
    TaskId: String(TaskId),
    Remarks,
  });

  const response = await apiClient.post("/TaskClose", body.toString());
  return response.data; // Note: this will be XML
};
