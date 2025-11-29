import React, { useState, useEffect } from 'react';
import School1 from '../../../../assets/images/School 4.png';
import { FaStar, FaUsers, FaGraduationCap, FaIdCard } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useNavigate } from "react-router-dom";
import { schoolsAPI } from '../../../../services/apiService';
import greenTwoTrue from '../../../../assets/icons/greenTwoTrue.svg';
import personcard from '../../../../assets/icons/personcard.svg';
import buildingsblack from '../../../../assets/icons/buildingsblack.svg';
import studentss from '../../../../assets/icons/studentss.svg';

const BestSchools = () => {
   const navigate = useNavigate();

    const goToSchoolProfile = () => {
        navigate("/schoolProfile/" + BestSchool.school_id);
    };
    const goTocontactPage = () => {
        navigate("/Contact");
    };
    const [BestSchool, setBestSchool] = useState(null);
    const [imageError, setImageError] = useState(false);
    const [loading, setLoading] = useState(true);



    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 300);
        return () => clearTimeout(timer);
    }, []);
    useEffect(() => {
        const fetchBestSchool = async () => {
            try {
                const response = await schoolsAPI.getBest();
                const schools = response.data?.data?.schools || [];
                if (schools.length > 0) {
                    setBestSchool(schools[0]); // نعرض أول مدرسة فقط

                }

            } catch (error) {
                console.error('Error fetching best school:', error);
                setBestSchool(null);
            } finally {
                setLoading(false);
            }
        };
        fetchBestSchool();
    }, []);

    if (loading) {
        return (
            <div className="text-center py-20 text-gray-600 text-lg">
                جارٍ تحميل بيانات المدرسة المميزة...
            </div>
        );
    }

    if (!BestSchool) {
        return (
            <div className="text-center py-20 text-red-600 text-lg">
                لم يتم العثور على بيانات المدرسة المميزة.
            </div>
        );
    }

    return (
        <div className="font-cairo bg-babyBlue py-16 px-4" dir="rtl">
            <div className="max-w-full mx-auto space-y-8">
                <motion.h2
                    className="text-4xl font-semibold text-green-600 text-center flex items-center justify-center"
                    initial={{ opacity: 0, y: -20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <img src={greenTwoTrue} alt="icon" className="w-12 h-12" />

                    المدرسة المميزة لهذا العام
                </motion.h2>

                <div className="flex flex-col lg:flex-row items-center gap-12">
                    {/* صورة المدرسة */}
                    <motion.div
                        className="w-full lg:w-1/2 rounded-xl overflow-hidden shadow-lg relative"
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                    >

                        {!imageError ? (

                            <img
                                src={BestSchool.cover_url??BestSchool.logo_url??School1}
                                alt="المدرسة المميزة"
                                className="w-full h-auto object-cover"
                                onError={() => setImageError(true)}
                            />
                        ) : (
                            <div className="w-full h-[500px] bg-gray-200 flex items-center justify-center">
                                <div className="text-gray-500">Unable to load image</div>
                            </div>
                        )}

                        {/* التقييم أعلى يسار الصورة */}
                        <motion.div
                            className="absolute top-4 left-4 bg-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1 shadow cursor-pointer"
                            whileHover={{ scale: 1.05 }}
                            transition={{ duration: 0.3 }}
                        >
                            <FaStar className="text-yellow-500" />
                            <span className="text-green-500">{BestSchool.rating?.toFixed(1)}</span>
                            <span className="text-gray-600 font-normal">({BestSchool.reviews_count} تقييم)</span>
                        </motion.div>
                    </motion.div>

                    {/* تفاصيل المدرسة */}
                    <motion.div
                        className="w-full lg:w-1/2 space-y-4 mt-5 text-black"
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                    >
                        <h3 className="text-2xl font-semibold text-secondary">{BestSchool.name || 'N/A'}</h3>
                        <  ul className="text-gray-800 font-normal space-y-1">
                            <div className="flex items-center gap-1 mb-5">
                                <img src={personcard} alt="icon" className="w-[45px] h-[24px]" />

                                {/* <FaIdCard className="w-4 h-4" /> */}
                                <li>مدير المدرسة ({BestSchool.manager || 'N/A'})</li>
                            </div>

                            <div className="flex gap-9 text-sm mb-8">
                                <div className="flex flex-col items-start text-black">
                                    <div className="flex items-center gap-1"></div>
                                    <img src={studentss} alt="icon" className="w-[45px] h-[24px] mt-4" />

                                    {/* <FaUsers className="w-4 h-4" /> */}
                                    <span className="font-bold">{BestSchool.student_count || 'N/A'} طالب وطالبة</span>
                                </div>
                            </div>

                            <div className="flex flex-col items-start text-black">
                                <div className="flex items-center gap-1">
                                    <img src={buildingsblack} alt="icon" className="w-[45px] h-[24px]" />
                                    {/* <FaGraduationCap className="w-4 h-4" /> */}
                                    <span className="font-bold text-lg">{BestSchool.level || 'N/A'}</span>
                                </div>
                                {/* <span className="font-light mr-2 mt-2">(من الصف السابع وحتى التاسع)</span> */}
                            </div>

                        </ul>

                        {/* ____________________________________________________ */}


                        {/* الميزات */}
                        {/* الميزات */}
                        <motion.div
                            className="mt-4 space-y-2 text-black font-normal"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                        >
                            <p className="font-bold">ما يُميِّزنا:</p>
                            <p className="flex items-center gap-2">
                                <img src={greenTwoTrue} alt="icon" className="w-5 h-5" />
                                {BestSchool.description}
                            </p>


                        </motion.div>


                        {/* الأزرار */}
                        <div className="flex gap-4 mt-6">
                            <motion.button
                                onClick={goTocontactPage}


                                className="bg-primary text-white px-20 py-2 rounded-lg hover:bg-primary/80 transition"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                تواصل معنا
                            </motion.button>
                            <motion.button
                                onClick={goToSchoolProfile}

                                className="border border-primary text-primary px-20 py-2 rounded-lg hover:bg-primary hover:text-white transition"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                عرض التفاصيل
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default BestSchools;
