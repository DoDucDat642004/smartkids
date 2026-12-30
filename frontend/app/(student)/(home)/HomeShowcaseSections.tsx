"use client";

import type { Variants } from "framer-motion";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Star,
  Trophy,
  Users,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  PlayCircle,
  Zap,
  Quote,
  Calendar,
  ArrowUpRight,
} from "lucide-react";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 50, duration: 0.8 },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
};



export function HomeShowcaseSections() {
  return (
    <>
      {/* 6.5. MEET OUR TUTORS */}
      <section className="py-24 bg-gradient-to-br from-indigo-50/50 to-white relative z-10">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div className="max-w-2xl">
              <span className="text-indigo-600 font-bold tracking-wider uppercase text-sm mb-2 block">
                Đội ngũ giảng dạy
              </span>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
                Gặp Gỡ Những{" "}
                <span className="text-indigo-600">Người Bạn Đồng Hành</span>
              </h2>
              <p className="text-slate-600 text-lg">
                Không chỉ là giáo viên, họ là những người truyền lửa đam mê. Đội
                ngũ SmartKids bao gồm cả AI Tutor thông minh và các thầy cô bản
                ngữ giàu kinh nghiệm.
              </p>
            </div>
            <Link
              href="/live-tutors"
              className="hidden md:flex items-center gap-2 text-indigo-600 font-bold hover:bg-indigo-50 px-4 py-2 rounded-full transition-colors group"
            >
              Xem tất cả gia sư{" "}
              <ArrowRight
                size={20}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                name: "Cô Sarah",
                role: "Native Speaker",
                img: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80",
                tag: "🇺🇸 USA",
              },
              {
                name: "Thầy David",
                role: "IELTS 8.5",
                img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
                tag: "🇬🇧 UK",
              },
              {
                name: "Nova AI",
                role: "Trợ lý ảo 24/7",
                img: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80",
                tag: "🤖 AI",
                isAI: true,
              },
              {
                name: "Cô Lan Anh",
                role: "Thạc sĩ GD",
                img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
                tag: "🇻🇳 VN",
              },
            ].map((tutor, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -10 }}
                viewport={{ once: true }}
                className="group bg-white p-4 rounded-[2rem] shadow-lg shadow-indigo-100 border border-indigo-50/50 text-center relative overflow-hidden transition-all duration-300"
              >
                <div className="w-full h-56 rounded-2xl overflow-hidden mb-5 relative shadow-inner">
                  <img
                    src={tutor.img}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                    alt={tutor.name}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  <span className="absolute top-3 right-3 bg-white/95 backdrop-blur-md text-xs font-bold px-3 py-1.5 rounded-full shadow-sm border border-slate-100">
                    {tutor.tag}
                  </span>

                  {tutor.isAI && (
                    <span className="absolute bottom-3 left-3 bg-purple-600/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-lg flex items-center gap-1 animate-pulse">
                      <Zap size={10} fill="currentColor" /> Online 24/7
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-1">
                  {tutor.name}
                </h3>
                <p className="text-indigo-600 font-semibold text-sm mb-3 uppercase tracking-wide">
                  {tutor.role}
                </p>
                <div className="flex justify-center gap-1 text-yellow-400 text-sm mb-5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={16} fill="currentColor" />
                  ))}
                </div>
                <button className="w-full py-3 rounded-xl bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-600 hover:text-white transition-all shadow-sm hover:shadow-indigo-200">
                  Kết nối ngay
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6.6. LATEST BLOGS */}
      <section className="py-24 bg-white relative z-10">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-green-600 font-bold tracking-wider uppercase text-sm mb-2 block">
              Góc cha mẹ thông thái
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
              Bí Quyết <span className="text-green-600">Nuôi Dạy Con</span>
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">
              Cập nhật những phương pháp giáo dục hiện đại và kinh nghiệm đồng
              hành cùng con học tiếng Anh hiệu quả.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title:
                  "5 sai lầm khi dạy con học tiếng Anh tại nhà cha mẹ hay mắc phải",
                cat: "Phương pháp",
                date: "12/10/2023",
                img: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80",
              },
              {
                title: "Làm sao để con tự giác học mà không cần nhắc nhở?",
                cat: "Tâm lý",
                date: "10/10/2023",
                img: "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=800&q=80",
              },
              {
                title:
                  "Top 10 phim hoạt hình giúp bé luyện nghe tiếng Anh cực đỉnh",
                cat: "Giải trí",
                date: "05/10/2023",
                img: "https://images.unsplash.com/photo-1513258496098-dad22d5830b0?auto=format&fit=crop&w=800&q=80",
              },
            ].map((post, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -8 }}
                viewport={{ once: true }}
                className="group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-lg shadow-slate-200/50 border border-slate-100"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={post.img}
                    alt={post.title}
                    className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors"></div>
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-md">
                    {post.cat}
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-slate-400 text-xs mb-3 font-medium">
                    <Calendar size={14} /> {post.date}
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-4 group-hover:text-green-600 transition-colors leading-tight line-clamp-2">
                    {post.title}
                  </h3>
                  <Link
                    href="/blogs"
                    className="inline-flex items-center gap-2 text-sm font-bold text-green-600 hover:text-green-700 transition-colors"
                  >
                    Đọc tiếp <ArrowUpRight size={16} />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-700 px-8 py-3 rounded-full font-bold transition-all border border-slate-200"
            >
              Xem Thư Viện Bài Viết <BookOpen size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. PARENTS FEEDBACK */}
      <section className="py-24 bg-slate-50 relative z-10 border-t border-slate-200/60">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-black text-center text-slate-900 mb-16">
            Phụ Huynh Nói Gì Về{" "}
            <span className="text-blue-600">SmartKids?</span>
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Chị Minh Anh",
                role: "Mẹ bé Su (Lớp 2)",
                text: "Trước đây Su rất sợ học tiếng Anh, mỗi lần học là khóc. Từ khi dùng SmartKids, con tự giác cầm máy học mỗi tối để cày huy hiệu. Rất bất ngờ!",
                avatar: 30,
              },
              {
                name: "Anh Tuấn Hưng",
                role: "Bố bé Bin (Lớp 1)",
                text: "Giao diện đẹp, dễ dùng. Tôi thích nhất tính năng báo cáo, đi làm xa vẫn biết con hôm nay học được từ gì, phát âm sai chỗ nào. Rất yên tâm.",
                avatar: 12,
              },
              {
                name: "Chị Lan Phương",
                role: "Mẹ bé Bống (Lớp 3)",
                text: "Con mình phát âm chuẩn hơn hẳn nhờ tính năng AI Coach. Cô giáo trên lớp cũng khen Bống dạo này tự tin nói tiếng Anh hơn trước nhiều.",
                avatar: 45,
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.2 }}
                viewport={{ once: true }}
                className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 relative hover:shadow-lg transition-shadow"
              >
                <Quote
                  className="absolute top-8 right-8 text-slate-100 fill-slate-100"
                  size={50}
                />
                <div className="flex items-center gap-4 mb-6 relative z-10">
                  <img
                    src={`https://i.pravatar.cc/100?img=${item.avatar}`}
                    className="w-14 h-14 rounded-full border-2 border-white shadow-md"
                    alt={item.name}
                  />
                  <div>
                    <h4 className="font-bold text-slate-800 text-lg">
                      {item.name}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                      {item.role}
                    </p>
                  </div>
                </div>
                <div className="flex text-yellow-400 mb-4 relative z-10">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={18} fill="currentColor" />
                  ))}
                </div>
                <p className="text-slate-600 text-base italic leading-relaxed relative z-10">
                  &quot;{item.text}&quot;
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CTA SECTION */}
      <section className="py-24 container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-[3rem] p-12 md:p-24 text-white relative overflow-hidden text-center shadow-2xl shadow-blue-500/30"
        >
          {/* Decorative Circles */}
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
            <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-white rounded-full blur-[100px] opacity-20"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-96 h-96 bg-purple-500 rounded-full blur-[100px] opacity-30"></div>
          </div>

          <div className="relative z-10 max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight drop-shadow-sm">
              Đừng Để Bé Bỏ Lỡ <br />
              <span className="text-yellow-300">Giai Đoạn Vàng!</span>
            </h2>
            <p className="text-xl text-blue-100 mb-10 leading-relaxed max-w-2xl mx-auto">
              Độ tuổi 6-12 là thời điểm tốt nhất để não bộ tiếp thu ngôn ngữ.
              Đăng ký ngay hôm nay để nhận gói quà tặng{" "}
              <strong className="text-white border-b-2 border-yellow-300">
                VIP Starter Pack
              </strong>{" "}
              trị giá 500.000đ.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-5">
              <button className="bg-yellow-400 text-yellow-900 px-10 py-5 rounded-2xl font-black text-xl shadow-xl shadow-yellow-500/30 hover:bg-yellow-300 transition transform hover:-translate-y-1">
                Đăng Ký Học Thử Ngay
              </button>
              <button className="bg-white/10 backdrop-blur-md border-2 border-white/30 text-white px-10 py-5 rounded-2xl font-bold text-xl hover:bg-white/20 transition">
                Nhận Tư Vấn Miễn Phí
              </button>
            </div>

            <p className="mt-10 text-sm text-blue-200/80 font-medium">
              🎁 <strong>Ưu đãi bao gồm:</strong> 7 ngày học Full tính năng • Bộ
              Ebook từ vựng • Kiểm tra trình độ 1:1
            </p>
          </div>
        </motion.div>
      </section>
    </>
  );
}
