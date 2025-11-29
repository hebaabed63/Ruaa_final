import { useState, useEffect } from "react";
import { getManagerProfile } from "../../../services/apiService";
import { schoolService ,postsService} from "../services/schoolService";

export const useSchoolData = () => {
    const [schoolData, setSchoolData] = useState(null);
    const [schoolId, setSchoolId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedData, setEditedData] = useState({ achievements: [], activities: [], posts: [] });

    // ✅ States للـ previews
    const [coverPreview, setCoverPreview] = useState('');
    const [logoPreview, setLogoPreview] = useState('');

    // ✅ States للإنجازات - صحيح
    const [newAchievement, setNewAchievement] = useState({
        title: '',
        description: '',
        image: '',
        date: ''
    });

    // ✅ تصحيح: image يجب أن يكون images (بالجمع) وهو array
    const [newActivity, setNewActivity] = useState({
        title: '',
        description: '',
        images: [],  // ✅ مصحح من "image" إلى "images"
        location: '', // ✅ إضافة location
        date: ''
    });

    // ✅ States للمنشورات
    const [posts, setPosts] = useState([]);
    const [newPost, setNewPost] = useState({
        content: '',
        image: '',
        type: 'announcement'
    });
    const [saveSuccess, setSaveSuccess] = useState(false);

    // Helper function لبناء URL الصورة
    const getImageURL = (imagePath) => {
        if (!imagePath) return '';
        if (imagePath.startsWith('http') || imagePath.startsWith('data:')) {
            return imagePath;
        }
        return `http://localhost:8000/storage/${imagePath}`;
    };

    // Load school ID from manager
    useEffect(() => {
        const loadManager = async () => {
            try {
                const profile = await getManagerProfile();
                const id = profile?.data?.school_id;

                if (!id) {
                    console.error("❌ لم يتم العثور على school_id");
                    return;
                }

                setSchoolId(id);
            } catch (error) {
                console.error("❌ فشل جلب بيانات المدير:", error);
            }
        };

        loadManager();
    }, []);

    // Load school data after school_id
    useEffect(() => {
        if (!schoolId) return;

        const loadSchool = async () => {
            try {
                setLoading(true);
                const info = await schoolService.getSchoolData(schoolId);
                if (info.success) {
                    // ✅ تأكد من وجود arrays للإنجازات والأنشطة
                    const dataWithDefaults = {
                        ...info.data,
                        achievements: info.data.achievements || [],
                        activities: info.data.activities || []
                    };

                    setSchoolData(dataWithDefaults);
                    setEditedData(dataWithDefaults);

                    // ✅ تحديث الـ previews عند تحميل البيانات
                    setCoverPreview(getImageURL(info.data.coverImage || info.data.cover_image));
                    setLogoPreview(getImageURL(info.data.logo));
                } else {
                    console.error("❌ فشل جلب بيانات المدرسة:", info.message);
                }
            } catch (error) {
                console.error("❌ فشل جلب بيانات المدرسة:", error);
            } finally {
                setLoading(false);
            }
        };

        loadSchool();
    }, [schoolId]);

    // Input handlers
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEditedData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleContactInfoChange = (e) => {
        const { name, value } = e.target;
        setEditedData(prev => ({
            ...prev,
            contactInfo: {
                ...prev.contactInfo,
                [name]: value,
            },
        }));
    };

    // تحويل base64 إلى File
    const base64ToFile = async (base64String, filename) => {
        try {
            const response = await fetch(base64String);
            const blob = await response.blob();
            return new File([blob], filename, { type: blob.type });
        } catch (error) {
            console.error("❌ فشل تحويل الصورة:", error);
            return null;
        }
    };

    // Save
    const saveChanges = async () => {
        try {
            setSaving(true);

            const dataToSave = { ...editedData };

            // تحويل صورة الغلاف من base64 إلى File إذا كانت جديدة
            if (dataToSave.coverImage && typeof dataToSave.coverImage === 'string' && dataToSave.coverImage.startsWith('data:')) {
                const coverFile = await base64ToFile(dataToSave.coverImage, 'cover.jpg');
                if (coverFile) {
                    dataToSave.coverImage = coverFile;
                } else {
                    delete dataToSave.coverImage;
                }
            } else if (dataToSave.coverImage && typeof dataToSave.coverImage === 'string') {
                delete dataToSave.coverImage;
            }

            // تحويل اللوجو من base64 إلى File إذا كان جديد
            if (dataToSave.logo && typeof dataToSave.logo === 'string' && dataToSave.logo.startsWith('data:')) {
                const logoFile = await base64ToFile(dataToSave.logo, 'logo.jpg');
                if (logoFile) {
                    dataToSave.logo = logoFile;
                } else {
                    delete dataToSave.logo;
                }
            } else if (dataToSave.logo && typeof dataToSave.logo === 'string') {
                delete dataToSave.logo;
            }

            const response = await schoolService.updateSchoolData(schoolId, dataToSave);

            if (response.success) {
                const updatedSchoolData = response.data.school || response.data;

                setSchoolData(updatedSchoolData);
                setEditedData(updatedSchoolData);

                // تحديث الـ previews
                if (response.data.coverImage) {
                    setCoverPreview(response.data.coverImage);
                } else if (updatedSchoolData.cover_image) {
                    setCoverPreview(getImageURL(updatedSchoolData.cover_image));
                }

                if (response.data.logo) {
                    setLogoPreview(response.data.logo);
                } else if (updatedSchoolData.logo) {
                    setLogoPreview(getImageURL(updatedSchoolData.logo));
                }

                setIsEditing(false);
            
                alert("✅ تم حفظ التغييرات بنجاح!");
                 window.location.reload();
            } else {
                console.error("❌ فشل في تحديث البيانات:", response.message);
                alert("فشل في تحديث البيانات: " + response.message);
            }

        } catch (error) {
            console.error("❌ فشل تحديث بيانات المدرسة:", error);
            alert("حدث خطأ أثناء حفظ البيانات: " + error.message);
        } finally {
            setSaving(false);
        }
    };

    const cancelEditing = () => {
        setEditedData(schoolData);
        setIsEditing(false);

        // إعادة الـ previews للأصلية
        setCoverPreview(getImageURL(schoolData.coverImage || schoolData.cover_image));
        setLogoPreview(getImageURL(schoolData.logo));
    };

    // ✅ دوال الإنجازات
   const addAchievement = async (achievement) => {
  try {
    const formData = new FormData();

    // إضافة الحقول النصية
    if (achievement.title) formData.append("title", achievement.title);
    if (achievement.description) formData.append("description", achievement.description);
    if (achievement.date) formData.append("date", achievement.date);

    // ✅ إضافة الصورة فقط إذا كانت File
    if (achievement.image instanceof File) {
      formData.append("image", achievement.image);
    }

    // ✅ للتحقق من محتويات FormData
    console.log('📤 إرسال FormData:');
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }

    const res = await schoolService.addAchievement(schoolId, formData);

    if (res.success && res.data) {
      setEditedData(prev => ({
        ...prev,
        achievements: [...(prev.achievements || []), res.data]
      }));
      return res.data;
    } else {
      console.error("❌ فشل في إضافة الإنجاز");
      return null;
    }
  } catch (error) {
    console.error("❌ خطأ في addAchievement:", error);
    return null;
  }
};
    const updateAchievement = async (id, formData) => {
  try {

//   console.log('📤 محتويات FormData:');
//     for (let [key, value] of formData.entries()) {
//       console.log(`${key}:`, value);
//     }
    const response = await schoolService.updateAchievement(id, formData);

  console.log(response);

    if (response.success && response.data) {
      // ✅ تحديث الـ state بالبيانات المرجعة من السيرفر
      setEditedData(prev => ({
        ...prev,
        achievements: prev.achievements.map(ach =>
          ach.id === id ? response.data : ach
        )
      }));
    }

    return response;
  } catch (error) {
    console.error("❌ خطأ في updateAchievement:", error);
    return { success: false, message: "فشل في التحديث" };
  }
};

    const deleteAchievement = async (id) => {
        const response = await schoolService.deleteAchievement(id);
        if (response.success) {
            setEditedData(prev => ({
                ...prev,
                achievements: prev.achievements.filter(ach => ach.id !== id)
            }));
        }
        return response;
    };

    // ✅ دوال الأنشطة
    const addActivity = async (activity, schoolId) => {
        try {
            const formData = new FormData();
            formData.append("title", activity.title);
            formData.append("description", activity.description || "");
            formData.append("date", activity.date || "");
            formData.append("location", activity.location || "");

            if (activity.images instanceof File) {
                formData.append("images", activity.images);
            }

            const res = await schoolService.addActivity(schoolId, formData);

            if (res.success) {
                setEditedData(prev => ({
                    ...prev,
                    activities: [...(prev.activities || []), res.data.data]
                }));
                return res.data.data;
            }

            return null;
        } catch (error) {
            console.error("❌ فشل إضافة النشاط:", error);
            return null;
        }
    };


    const updateActivity = async (activityId, updatedActivity) => {
        try {
            const formData = new FormData();
            formData.append("title", updatedActivity.title);
            formData.append("description", updatedActivity.description || "");
            formData.append("date", updatedActivity.date || "");

            if (updatedActivity.image instanceof File) {
                formData.append("image", updatedActivity.image);
            }

            const res = await schoolService.updateActivity(activityId, formData);

            if (res.success) {
                setEditedData(prev => ({
                    ...prev,
                    activities: prev.activities.map(act =>
                        act.id === activityId ? res.data.data : act
                    )
                }));

                return res.data.data;
            }

            return null;
        } catch (error) {
            console.error("❌ فشل تحديث النشاط:", error);
            return null;
        }
    };


    const deleteActivity = async (activityId) => {
        try {
            const res = await schoolService.deleteActivity(activityId);

            if (res.success) {
                setEditedData(prev => ({
                    ...prev,
                    activities: prev.activities.filter(act => act.id !== activityId)
                }));
                return true;
            }

            return false;
        } catch (error) {
            console.error("❌ فشل حذف النشاط:", error);
            return false;
        }
    };
const addPost = async (newPost) => {
  try {
    const formData = new FormData();
    if (newPost.text) formData.append('text', newPost.text);

    if (newPost.images && newPost.images.length > 0) {
      newPost.images.forEach((img, index) => {
        formData.append(`images[${index}]`, img);
      });
    }

    const res = await schoolService.addPost(schoolData.id, formData); // تمرير schoolId
    if (res.success) {
      setPosts(prev => [res.data, ...prev]);
      setNewPost({ text: '', images: [] });
    }
  } catch (err) {
    console.error('❌ فشل في إضافة المنشور:', err);
  }
};




    return {
        schoolData,
        loading,
        saving,
        isEditing,
        editedData,
        setIsEditing,
        setEditedData,
        handleInputChange,
        handleContactInfoChange,
        saveChanges,
        cancelEditing,
        // Preview states
        coverPreview,
        setCoverPreview,
        logoPreview,
        setLogoPreview,
        // States الإنجازات والأنشطة
        newAchievement,
        setNewAchievement,
        newActivity,
        setNewActivity,
        // دوال الإنجازات والأنشطة
        addAchievement,
        updateAchievement,
        deleteAchievement,
        addActivity,
        updateActivity,
        deleteActivity,
        // منشورات
        addPost
    };
};
