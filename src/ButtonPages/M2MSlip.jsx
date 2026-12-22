import { useState, useEffect, useRef } from "react";
import CrossChapterSearch from "../Components/CrossSearch";
import EntryField from "../Components/EntryField";
import TextArea from "../Components/TextArea";
import FilterButton from "../Members/Components/FilterButton";
import { getDate } from '../utils/getDate.mjs';
import { X, Users, MapPin, Camera, Image as ImageIcon, MessageSquare, Calendar, Loader2 } from "lucide-react";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

// --- Utility: Client-Side Image Compression ---
const compressImage = (file, maxWidth = 1200, quality = 0.7) => {
  return new Promise((resolve, reject) => {
    // If file is already JPEG/WebP/PNG and small (< 1MB), return as is
    if (file.size < 1024 * 1024) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Canvas is empty"));
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, "") || "meeting_photo";
            const newFile = new File([blob], `${baseName}.jpg`, {
              type: "image/jpeg",
              lastModified: Date.now(),
            });
            resolve(newFile);
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

function ButtonPage({ onClose = () => {}, prefillPartner = "", onDirtyChange }) {
  const todaysDate = getDate();

  const [chapterName, setChapterName] = useState("");
  const [date, setDate] = useState(todaysDate);
  const [location, setLocation] = useState("");
  const [conversationTopic, setConversationTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [imageUploading, setImageUploading] = useState(false); // Separate loader for image
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const [member2Name, setMember2Name] = useState(prefillPartner);
  const [username, setUsername] = useState("");
  const [userLoading, setUserLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState("");
  const [imageError, setImageError] = useState(null);
  const closeTimeoutRef = useRef(null);

  useEffect(() => {
    const isDirty = Boolean(
      member2Name || chapterName || location || conversationTopic || imageUrl
    );
    onDirtyChange?.(isDirty && !submitted);
  }, [member2Name, chapterName, location, conversationTopic, imageUrl, submitted, onDirtyChange]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        setUserLoading(true);
        const res = await fetch(
          `${import.meta.env.VITE_BACKEND_SERVER}/auth/getuser`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            signal: controller.signal,
          }
        );
        if (!res.ok) throw new Error("Failed to fetch user");
        const user = await res.json();
        if (!controller.signal.aborted && user?.username) {
          setUsername(user.username);
        }
      } catch (e) {
        if (e.name === "AbortError") return;
        console.error(e);
        if (!controller.signal.aborted) setUsername("");
      } finally {
        if (!controller.signal.aborted) setUserLoading(false);
      }
    })();
    return () => {
      controller.abort();
    };
  }, []);

  const handleImageChange = async (e) => {
    setImageError(null);
    const originalFile = e.target.files?.[0];
    if (!originalFile) return;

    if (originalFile.type && !ALLOWED_IMAGE_TYPES.has(originalFile.type.toLowerCase())) {
      setImageError("Unsupported file type. Please select a JPEG, PNG, or WebP image.");
      e.target.value = null;
      return;
    }

    if (originalFile.size > 20 * 1024 * 1024) {
      setImageError("File is too large. Please upload an image smaller than 20MB.");
      e.target.value = null;
      return;
    }

    try {
      setImageUploading(true);
      const processedFile = await compressImage(originalFile);

      const formData = new FormData();
      formData.append("photo", processedFile);

      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_SERVER}/auth/upload/photo`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        }
      );

      if (!res.ok) {
        throw new Error(`Upload failed with status: ${res.status}`);
      }

      const data = await res.json();
      if (data?.url) {
        setImageUrl(data.url);
      } else {
        setImageError(data?.error || "Image upload failed.");
      }
    } catch (err) {
      console.error("Upload Error:", err);
      if (err.message === "Failed to fetch") {
        setImageError("Network error or file too large. Please try a smaller image.");
      } else {
        setImageError(err.message || "Image upload failed.");
      }
    } finally {
      setImageUploading(false);
      e.target.value = null;
    }
  };

  const validateForm = () => {
    if (userLoading || !username) return "User session is still loading. Please wait a moment.";
    if (!member2Name) return "Please select Member 2.";
    if (!chapterName) return "Please select a Chapter.";
    if (!date) return "Please select a date.";
    if (!location) return "Please enter the meeting location.";
    if (!conversationTopic) return "Please enter the topic of conversation.";
    if (!imageUrl) return "Please upload an image.";
    return null;
  };

  const handleSubmit = async () => {
    if (loading || submitted) return;
    setError(null);
    setResponse(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const formData = {
      member2_name: member2Name,
      chapter_name: chapterName,
      meeting_date: date,
      location: location,
      discussion_points: conversationTopic,
      created_by_username: username,
      status: false,
      image_url: imageUrl,
    };

    try {
      setLoading(true);
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_SERVER}/slips/one2one/createone2one`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
          credentials: "include",
        }
      );
      const result = await res.json().catch(() => ({}));

      if (result?.errors || !res.ok) {
        const errMsg = result?.errors?.[0]
          ? `${result?.errors?.[0].path} : ${result?.errors?.[0].msg}`
          : (result?.message || result?.error || "An error occurred during submission.");
        setError(errMsg);
        return;
      }

      // Notify partner upon confirmed slip creation
      try {
        const notificationData = {
          receiver: formData.member2_name,
          sender: formData.created_by_username,
          header: `M2M Meeting Completed with ${formData.created_by_username}`,
          content: `Hi there! ${formData.created_by_username} has logged a completed Member-to-Member (M2M) meeting with you. Topic: ${formData.discussion_points}. Let's grow together!`,
          read: false,
          data: {
            action: "OPEN_M2M",
            partnerName: formData.created_by_username
          }
        };
        await fetch(
          `${import.meta.env.VITE_BACKEND_SERVER}/notification/createnotification`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(notificationData),
            credentials: "include",
          }
        );
      } catch (notifErr) {
        console.error("Failed to send M2M notification:", notifErr);
      }

      setSubmitted(true);
      setResponse("Slip submitted successfully!");
      closeTimeoutRef.current = setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      setError(err.message || "Submission failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center p-2 sm:p-4 min-h-screen bg-stone-50/50 dark:bg-black/20">
      <div className="relative w-full max-w-4xl bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-stone-100 dark:border-gray-800 flex flex-col h-full max-h-[95vh] sm:max-h-[90vh]">
        
        {/* Header Section */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50/50 dark:from-gray-800 dark:to-gray-900 p-5 sm:p-8 flex justify-between items-center border-b border-amber-100 dark:border-gray-800 shrink-0">
          <h2 className="text-xl sm:text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
            <span className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-xl text-amber-600 dark:text-amber-400">
              <Users size={24} className="sm:w-7 sm:h-7" />
            </span>
            SIB M to M Slip
          </h2>
          <button
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 sm:space-y-8 custom-scrollbar">
          
          {/* Section 1: Meeting Details */}
          <section className="space-y-4">
             <h3 className="text-xs sm:text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2 mb-2 sm:mb-4">
              <Calendar size={16} className="text-amber-500" />
              Meeting Logistics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <EntryField
                placeholder={userLoading ? "Loading..." : "Current Member"}
                label="Member 1 (You)"
                readOnly={true}
                type="text"
                value={userLoading ? "Loading..." : username}
                className="bg-gray-50 dark:bg-gray-800"
              />
              <CrossChapterSearch
                label="Member 2 (Partner) *"
                placeholder="Search a member"
                value={member2Name}
                onChange={setMember2Name}
                userstate={(user) => {
                  if (user?.chapter || user?.chapter_name) {
                    setChapterName(user.chapter || user.chapter_name);
                  }
                }}
              />
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <EntryField
                type="text"
                placeholder="Auto-filled from Member 2 (or enter chapter)"
                label="Chapter *"
                value={chapterName}
                onChange={setChapterName}
              />
              <EntryField
                type="date"
                placeholder="Date"
                label="Date"
                value={date}
                onChange={setDate}
              />
             </div>
             <div className="pt-2">
                <h3 className="text-xs sm:text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2 mb-3">
                  <MapPin size={16} className="text-amber-500" />
                  Location
                </h3>
               <EntryField
                type="text"
                placeholder="Where did you meet?"
                label=""
                value={location}
                onChange={setLocation}
              />
             </div>
          </section>

          {/* Section 2: Discussion */}
          <section className="bg-stone-50 dark:bg-gray-800/30 p-4 sm:p-6 rounded-2xl border border-stone-100 dark:border-gray-800 space-y-4">
             <h3 className="text-xs sm:text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <MessageSquare size={16} className="text-amber-500" />
              Conversation
            </h3>
            <TextArea
              label="Topic of conversation *"
              placeholder="Briefly describe the topics discussed..."
              value={conversationTopic}
              onChange={setConversationTopic}
              className="bg-white dark:bg-gray-900 min-h-[100px]"
            />
          </section>

          {/* Section 3: Proof of Meeting */}
          <section className="space-y-4">
             <h3 className="text-xs sm:text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Camera size={16} className="text-amber-500" />
              Proof of Meeting
            </h3>
            <div className={`relative p-4 border-2 border-dashed rounded-xl transition-colors ${imageUploading ? "bg-amber-50 border-amber-300" : "border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50 hover:bg-amber-50/50 dark:hover:bg-gray-800/50"}`}>
              <span className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-4">
                Upload Photo *
              </span>

              {imageUploading && (
                <div className="absolute inset-0 z-10 bg-white/50 dark:bg-black/50 flex items-center justify-center rounded-xl backdrop-blur-sm">
                   <span className="flex items-center gap-2 text-amber-600 font-semibold text-sm">
                     <Loader2 className="animate-spin" size={20} /> Optimizing & Uploading...
                   </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <label className="flex-1 flex flex-col items-center justify-center py-4 px-4 bg-amber-100 dark:bg-amber-900/30 hover:bg-amber-200 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-400 rounded-xl cursor-pointer transition-colors border border-amber-200 dark:border-amber-800">
                  <Camera size={24} className="mb-2" />
                  <span className="text-sm font-semibold">Take Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    disabled={loading || submitted || imageUploading}
                    onChange={handleImageChange}
                  />
                </label>
                <label className="flex-1 flex flex-col items-center justify-center py-4 px-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl cursor-pointer transition-colors border border-gray-200 dark:border-gray-700">
                  <ImageIcon size={24} className="mb-2" />
                  <span className="text-sm font-semibold">Gallery</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={loading || submitted || imageUploading}
                    onChange={handleImageChange}
                  />
                </label>
              </div>
              {imageUrl && (
                <div className="mt-4 relative group w-fit">
                  <img src={imageUrl} alt="Meeting Proof" className="h-32 w-auto object-cover rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg"></div>
                </div>
              )}
              {imageError && (
                <p className="mt-2 text-xs text-red-600 dark:text-red-400 font-medium flex items-center gap-1">
                   <X size={12} /> {imageError}
                </p>
              )}
            </div>
          </section>

        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shrink-0">
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400 text-center animate-pulse">
              {String(error)}
            </div>
          )}

          {response && (
            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-600 dark:border-green-900/50 dark:bg-green-900/20 dark:text-green-400 text-center">
              {String(response)}
            </div>
          )}

          <div className="flex w-full justify-end gap-3 sm:gap-4">
            <FilterButton
              content="Cancel"
              bg="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
              hover="hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 sm:px-8 py-3 text-gray-600 dark:text-gray-300 shadow-sm"
            />
            <FilterButton
              content={submitted ? "Submitted" : loading ? "Submitting..." : "Submit Slip"}
              bg="bg-gradient-to-r from-amber-400 to-yellow-500 dark:from-amber-600 dark:to-yellow-600"
              hover="hover:from-amber-500 hover:to-yellow-600 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30"
              onClick={handleSubmit}
              loading={loading || submitted}
              className="flex-1 sm:flex-none px-4 sm:px-8 py-3 text-white font-semibold transform transition hover:-translate-y-0.5"
            />
          </div>
        </div>
      </div>
    </div>
  );  
}

export default ButtonPage;