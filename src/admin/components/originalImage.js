// Reads the original image bytes without resizing or re-encoding them.
export function readOriginalImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read this image. Try another file.'));
    reader.onload = () => {
      const image = new Image();
      image.onload = () => resolve({ dataUrl: reader.result, width: image.naturalWidth, height: image.naturalHeight });
      image.onerror = () => reject(new Error('Could not read this image. Try another file.'));
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
