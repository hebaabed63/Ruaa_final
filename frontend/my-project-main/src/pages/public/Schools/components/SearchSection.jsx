import React, { useState, useRef, useEffect, useContext } from "react";
import { SchoolsContext } from "../context/SchoolsContext";
import { useNavigate } from "react-router-dom";
import { schoolsAPI } from "../../../../services/apiService"; // ✅ استدعاء API

import building from "../../../../assets/icons/buildingsblack.svg";
import students from "../../../../assets/icons/studentss.svg";
import locate from "../../../../assets/icons/locate.svg";
import search2 from "../../../../assets/icons/search2.svg";
import staryallow from "../../../../assets/icons/staryallow.svg";

import school1 from "../../../../assets/images/School 1.jpg";
import school2 from "../../../../assets/images/School 2.jpg";
import school3 from "../../../../assets/images/School 3.jpg";

// 🔹 Custom hook للأنيميشن عند الظهور
const useFadeInAnimation = (threshold = 0.1) => {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold }
    );

    if (elementRef.current) observer.observe(elementRef.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [elementRef, isVisible];
};

// 🔹 مكون البطاقة
const SchoolCard = ({ school, index, isVisible }) => {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  const goToSchoolProfile = () => {
    navigate(`/schoolProfile/${school.id}`);
  };

  const imageMap = {
    "School 1.jpg": school1,
    "School 2.jpg": school2,
    "School 3.jpg": school3,
  };

  return (
    <div
      className={`
        bg-white rounded-lg shadow-md overflow-hidden transition-all duration-500 cursor-pointer
        transform hover:scale-105 hover:shadow-xl
        ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}
      `}
      style={{ transitionDelay: `${index * 100}ms` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-48">

        <img
  src={school.image}
  alt="صورة مدرسة"
  className={`w-full h-full object-cover transition-all duration-500 ${
            isHovered ? 'scale-110' : 'scale-100'
          }`}
/>


        <div
          className={`absolute left-2 top-2 bg-white bg-opacity-90 px-2 py-1 rounded-full flex items-center gap-1 text-sm font-semibold transition-all duration-300 ${
          isHovered ? 'scale-110' : 'scale-100'
        }`}>
          <img src={staryallow} alt="نجمة التقييم" className="w-4 h-4" />
          <span className="text-[#4CAF50] font-medium">
            {school.rating || 0}
          </span>
          <span className="text-black font-light">
            ({school.reviews || 0} تقييم)
          </span>
        </div>
      </div>

      <div className="p-4 text-right">
        <h3
          className={`text-lg font-semibold mb-3 transition-colors duration-300 ${
          isHovered ? 'text-primary' : 'text-gray-900'
        }`}>
          {school.name}
        </h3>

        <div className="flex justify-between text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-1">
            <img src={locate} alt="موقع المدرسة" className="w-4 h-4" />
            <span>{school.location}</span>
          </div>
          <div className="flex items-center gap-1">
            <img src={students} alt="عدد الطلاب" className="w-4 h-4" />
            <span>{school.students} طالب</span>
          </div>
          <div className="flex items-center gap-1">
            <img src={building} alt="المستوى التعليمي" className="w-4 h-4" />
            <span>{school.levels}</span>
          </div>
        </div>

        <button
          onClick={goToSchoolProfile}
          className={`w-full font-medium border py-2 rounded-lg transition-all duration-300 transform ${
            isHovered
              ? 'bg-primary text-white border-primary scale-105'
              : 'text-primary border-primary hover:bg-primary hover:text-white'
          }`}
        >
          عرض التفاصيل
        </button>
      </div>
    </div>
  );
};

// 🔹 مكون البحث
const SearchComponent = ({ onSearch, searchLoading }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchQuery.trim()) await onSearch(searchQuery.trim());
  };

  return (
    <form onSubmit={handleSearch} className="mx-auto">
      <div
        className={`flex items-center bg-[#F2F3F0] rounded-lg px-4 py-3 shadow-sm transition-all duration-300 ${
          isFocused ? "border-primary shadow-md" : "border-gray-300"
        }`}
      >
        <img src={search2} alt="بحث" className="h-5 w-5 object-contain ml-2" />

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="ابحث عن اسم المدرسة أو المنطقة"
          disabled={searchLoading}
          className="w-full bg-[#F2F3F0] text-right focus:outline-none placeholder-[#A9A9A9] font-light"
        />

        {searchQuery && (
          <button
            type="submit"
            disabled={searchLoading}
            className={`mr-2 px-3 py-1 rounded-md text-sm font-medium transition-all duration-300 ${
              searchLoading
                ? "bg-gray-400 text-gray-600"
                : "bg-primary text-white hover:bg-secondary"
            }`}
          >
            {searchLoading ? "جاري..." : "بحث"}
          </button>
        )}
      </div>
    </form>
  );
};

// 🔹 المكون الرئيسي SearchSection
export default function SearchSection() {
  const [searchRef, isSearchVisible] = useFadeInAnimation(0.2);
  const [searchLoading, setSearchLoading] = useState(false);
  const [schools, setSchools] = useState([]);
  const [filteredSchools, setFilteredSchools] = useState([]);
  const [showResults, setShowResults] = useState(false);

  // ✅ جلب أول 3 مدارس من قاعدة البيانات عند التحميل
  useEffect(() => {
    const fetchInitialSchools = async () => {
      try {
        setSearchLoading(true);
        const response = await schoolsAPI.getAll({ page: 1, limit: 3 });
        const payload = response?.data ?? response;
        const data =
          payload?.data?.schools ||
          payload?.schools ||
          payload?.data ||
          payload;
 console.log("🏫 البيانات المجلوبة من API:", data);
        const formatted = (data || []).map((s, i) => ({

          id: s.school_id || s.id || i,
          name: s.name || s.english_name || "مدرسة غير محددة",
          image:
            s.cover_image || s.logo
           ? `http://localhost:8000/storage/${s.cover_image||s.logo}`
            : school3,


          location: s.city || s.region || s.address || "غير محدد",
          students: s.students_count || "غير محدد",
          levels: s.level || "غير محدد",
          rating: parseFloat(s.rating) || 0,
          reviews: s.reviews_count || 0,
        }));
       console.log("🏫 المدارس المجلوبة:", formatted);
        setSchools(formatted);
        setFilteredSchools(formatted);
      } catch (error) {
        console.error("❌ فشل في جلب المدارس:", error);
      } finally {
        setSearchLoading(false);
      }
    };

    fetchInitialSchools();
  }, []);

  // ✅ البحث من قاعدة البيانات
  const handleSearch = async (query) => {
    try {
      setSearchLoading(true);
      const response = await schoolsAPI.search({ q: query, page: 1, limit: 50 });
      const payload = response?.data ?? response;
      const data =
        payload?.data?.schools ||
        payload?.schools ||
        payload?.data ||
        payload;

      const formatted = (data || []).map((s, i) => ({
        id: s.school_id || s.id || i,
        name: s.name || s.english_name || "مدرسة غير محددة",
        image:
          s.image ||
          s.logo ||
          s.cover_image ||
          [school1, school2, school3][i % 3],
        location: s.city || s.region || s.address || "غير محدد",
        students: s.students_count || "غير محدد",
        levels: s.level || "غير محدد",
        rating: parseFloat(s.rating) || 0,
        reviews: s.reviews_count || 0,
      }));

      setFilteredSchools(formatted);
      setShowResults(true);
    } catch (error) {
      console.error("❌ فشل البحث:", error);
    } finally {
      setSearchLoading(false);
    }
  };

  const displaySchools = showResults ? filteredSchools : schools;

  return (
    <div className="font-cairo bg-white text-black" dir="rtl">
      {/* 🔍 قسم البحث */}
      <section className="py-10 px-4 bg-white w-full">
        <div
          ref={searchRef}
          className={`transition-all duration-1000 ${
            isSearchVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <SearchComponent
            onSearch={handleSearch}
            searchLoading={searchLoading}
          />
        </div>

        {showResults && (
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              تم العثور على{" "}
              <span className="font-bold text-primary">
                {filteredSchools.length}
              </span>{" "}
              مدرسة
            </p>
            <button
              onClick={() => {
                setShowResults(false);
                setFilteredSchools(schools);
              }}
              className="mt-2 text-primary hover:text-secondary transition-colors duration-300 text-sm"
            >
              عرض جميع المدارس
            </button>
          </div>
        )}
      </section>

      {/* 🏫 عرض بطاقات المدارس */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          {displaySchools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {displaySchools.map((school, index) => (
                <SchoolCard
                  key={school.id}
                  school={school}
                  index={index}
                  isVisible={true}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 bg-gray-200 rounded-lg animate-pulse"></div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
