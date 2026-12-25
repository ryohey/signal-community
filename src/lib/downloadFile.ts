export const downloadFile = (
  data: ArrayBuffer,
  type: string,
  fileName: string,
) => {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.click()
  // Some browsers read it a little after the click
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
