// faceService.ts
import apiClient from "./axiosInstance";

interface FaceCompareParams {
  szAPIKey: string;
  szDeviceType: string;
  UserId: number;
  EncodedImage1: string; // base64 string
}

export const getFaceCompare = async (params: FaceCompareParams) => {
  try {
    const response = await apiClient.post("/Workforce/Services/MobileSerivce.asmx/GetFaceCompare", null, {
      params: {
        szAPIKey: params.szAPIKey,
        szDeviceType: params.szDeviceType,
        UserId: params.UserId,
        EncodedImage1: params.EncodedImage1,
      },
    });

    return response.data;
  } catch (error) {
    console.error("GetFaceCompare API Error:", error);
    throw error;
  }
};
