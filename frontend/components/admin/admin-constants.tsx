import {
  LayoutDashboard,
  PieChart,
  Library,
  School,
  Users,
  Baby,
  GraduationCap,
  Gamepad2,
  Gift,
  MessageSquare,
  TicketPercent,
  BellRing,
  Megaphone,
  CreditCard,
  Shield,
  History,
  Settings,
  Newspaper,
  ClipboardCheck,
  Package,
  Receipt,
  Briefcase,
  FileSignature,
  Headphones,
  FolderOpen,
  Bot,
} from "lucide-react";

export const ADMIN_MENU = [
  {
    group: "TỔNG QUAN",
    items: [
      {
        name: "Dashboard",
        icon: <LayoutDashboard size={20} />,
        href: "/admin",
      },
      {
        name: "Báo cáo Đào tạo",
        icon: <PieChart size={20} />,
        href: "/admin/analytics",
      },
    ],
  },

  {
    group: "QUẢN LÝ ĐÀO TẠO",
    items: [
      {
        name: "Kho Khóa học",
        icon: <Library size={20} />,
        href: "/admin/courses",
      },
      {
        name: "Duyệt Game và cuộc thi",
        icon: <ClipboardCheck size={20} />,
        href: "/admin/approvals",
      },
      {
        name: "Quản lý Lớp học",
        icon: <School size={20} />,
        href: "/admin/classes",
      },
      {
        name: "Kho Tài nguyên",
        icon: <FolderOpen size={20} />,
        href: "/admin/resources",
      },
    ],
  },

  {
    group: "NGƯỜI DÙNG",
    items: [
      {
        name: "Danh sách Học viên",
        icon: <Users size={20} />,
        href: "/admin/students",
      },
      {
        name: "Danh sách Phụ huynh",
        icon: <Baby size={20} />,
        href: "/admin/parents",
      },
    ],
  },

  {
    group: "ĐỐI TÁC & GIÁO VIÊN",
    items: [
      {
        name: "Danh sách Giảng viên",
        icon: <GraduationCap size={20} />,
        href: "/admin/tutors",
      },
      {
        name: "Tuyển dụng & Duyệt",
        icon: <Briefcase size={20} />,
        href: "/admin/recruitment",
      },
      {
        name: "Hợp đồng & Lương",
        icon: <FileSignature size={20} />,
        href: "/admin/contracts",
      },
      {
        name: "Yêu cầu & Đề xuất",
        icon: <MessageSquare size={20} />,
        href: "/admin/requests",
      },
    ],
  },

  {
    group: "KINH DOANH",
    items: [
      {
        name: "Quản lý Gói cước",
        icon: <Package size={20} />,
        href: "/admin/packages",
      },
      {
        name: "Quản lý Đăng ký",
        icon: <CreditCard size={20} />,
        href: "/admin/subscriptions",
      },
      {
        name: "Giao dịch & Hoàn tiền",
        icon: <Receipt size={20} />,
        href: "/admin/transactions",
      },
    ],
  },

  {
    group: "MARKETING & TRUYỀN THÔNG",
    items: [
      {
        name: "Tin tức & Blog",
        icon: <Newspaper size={20} />,
        href: "/admin/posts",
      },
      {
        name: "Banner Quảng cáo",
        icon: <Megaphone size={20} />,
        href: "/admin/banners",
      },
      {
        name: "Thông báo hệ thống",
        icon: <BellRing size={20} />,
        href: "/admin/notifications",
      },
      {
        name: "Mã giảm giá",
        icon: <TicketPercent size={20} />,
        href: "/admin/vouchers",
      },
    ],
  },

  {
    group: "GAMIFICATION",
    items: [
      {
        name: "Level & Huy hiệu",
        icon: <Gamepad2 size={20} />,
        href: "/admin/gamification",
      },
      {
        name: "Cửa hàng đổi quà",
        icon: <Gift size={20} />,
        href: "/admin/shop",
      },
      {
        name: "Kiểm duyệt Cộng đồng",
        icon: <Shield size={20} />,
        href: "/admin/community",
      },
    ],
  },

  {
    group: "HỆ THỐNG & HỖ TRỢ",
    items: [
      {
        name: "Ticket Hỗ trợ",
        icon: <Headphones size={20} />,
        href: "/admin/support",
      },
      {
        name: "Phân quyền (Roles)",
        icon: <Users size={20} />,
        href: "/admin/roles",
      },
      {
        name: "Nhật ký hoạt động",
        icon: <History size={20} />,
        href: "/admin/audit-logs",
      },
      {
        name: "Cài đặt AI",
        icon: <Bot size={20} />,
        href: "/admin/ai-management",
      },
      {
        name: "Cài đặt hệ thống",
        icon: <Settings size={20} />,
        href: "/admin/settings",
      },
    ],
  },
];
