const IMGBB_API_URL = "https://api.imgbb.com/1/upload";

export const uploadImageToImgBb = async (file) => {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Falta configurar NEXT_PUBLIC_IMGBB_API_KEY para subir imagenes."
    );
  }

  if (!file) {
    throw new Error("No se envio ninguna imagen para subir.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `${IMGBB_API_URL}?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body: formData
    }
  );

  const result = await response.json();

  if (!response.ok || !result?.success || !result?.data?.url) {
    throw new Error(
      result?.error?.message || "No se pudo subir la imagen a ImgBB."
    );
  }

  return result.data.url;
};
