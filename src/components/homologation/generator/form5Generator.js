const generateTable5 = async (formData, submissionId) => {
  try {
    const templateUrl = `${process.env.PUBLIC_URL}/template/Table5.docx`;

    const response = await fetch(templateUrl);

    if (!response.ok) {
      throw new Error("Failed to load Table 5 official template");
    }

    const templateBlob = await response.blob();

    const url = window.URL.createObjectURL(templateBlob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `Table5-${submissionId}.docx`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);

  } catch (error) {
    console.error("Table 5 download error:", error);
    throw error;
  }
};

export default generateTable5;