/** Uploads a file to ImgBB and returns the hosted image URL. */
export async function uploadToImgBB(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY
  if (!key) throw new Error("Missing NEXT_PUBLIC_IMGBB_API_KEY")

  const body = new FormData()
  body.append("image", file)

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
    method: "POST",
    body,
  })
  const data = await res.json()
  if (!res.ok || !data?.data?.url) throw new Error("Image upload failed")
  return data.data.url as string
}
