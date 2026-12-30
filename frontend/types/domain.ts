import React from "react";

export interface SpeechRecognitionResultItem {
  transcript: string;
  confidence: number;
}

export interface SpeechRecognitionResultSlot {
  readonly length: number;
  readonly isFinal?: boolean;
  [index: number]: SpeechRecognitionResultItem;
}

export interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultSlot>;
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

export interface SpeechRecognitionController {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives?: number;
  start: () => void;
  stop: () => void;
  abort?: () => void;
  onstart?: (() => void) | null;
  onend?: (() => void) | null;
  onresult?: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror?: ((event: SpeechRecognitionErrorEventLike) => void) | null;
}

export interface BrowserSpeechWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionController;
  webkitSpeechRecognition?: new () => SpeechRecognitionController;
  webkitAudioContext?: typeof AudioContext;
}

export interface TranscriptLine {
  _id?: string;
  id?: string | number;
  start: number;
  end: number;
  text?: string;
  en?: string;
  vi?: string;
}

export interface UploadResult {
  url: string;
  filename?: string;
  mimetype?: string;
  size?: number;
}

export interface SmartStats {
  level?: number;
  currentXP?: number;
  nextLevelXP?: number;
  xp?: number;
  gold?: number;
  diamond?: number;
  diamonds?: number;
  streak?: number;
  score?: number;
  completedLessons?: number;
  totalLessons?: number;
  accuracy?: number;
  rating?: number;
}

export interface SmartAuditDetail {
  old?: unknown;
  new?: unknown;
  input?: unknown;
  output?: unknown;
}

export type IconComponent = React.ComponentType<{
  size?: number | string;
  className?: string;
  strokeWidth?: number | string;
}>;

export interface SmartTheme {
  bg?: string;
  color?: string;
  shadow?: string;
  text?: string;
  border?: string;
}

export interface SmartRecord {
  _id?: string;
  id?: string | number;
  key?: string;
  code?: string;
  slug?: string;
  access_token?: string;
  token?: string;
  appID?: number;
  serverSecret?: string;
  roomID?: string;
  userID?: string;
  userName?: string;
  title?: string;
  name?: string;
  fullName?: string;
  username?: string;
  label?: string;
  desc?: string;
  description?: string;
  shortDescription?: string;
  scheduleDescription?: string;
  content?: string;
  text?: string;
  question?: string;
  prompt?: string;
  answer?: string;
  correctAnswer?: string | number | boolean | string[];
  correctAnswers?: string[];
  hint?: string;
  explanation?: string;
  note?: string;
  feedback?: string;
  reply?: string;
  reason?: string;
  ruleName?: string;
  formula?: string;
  usage?: string;
  contentA?: string;
  contentB?: string;
  left?: string;
  right?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  ip?: string;
  targetId?: string;
  provider?: string;
  currency?: string;
  tier?: string;
  badge?: string;
  role?: string | SmartRecord;
  status?: string;
  type?: string;
  category?: string;
  topic?: string;
  module?: string;
  action?: string;
  level?: string | number;
  rarity?: string;
  difficulty?: string;
  lang?: string;
  flag?: string;
  color?: string;
  bg?: string;
  bgIcon?: string;
  icon?: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }> | string;
  avatar?: string;
  image?: string;
  imageUrl?: string;
  backgroundImage?: string;
  thumbnail?: string;
  video?: string;
  videoUrl?: string;
  youtubeId?: string;
  audio?: string;
  audioUrl?: string;
  lottieUrl?: string;
  url?: string;
  fileUrl?: string;
  link?: string;
  roomLink?: string;
  meetingLink?: string;
  recordingUrl?: string;
  phonetic?: string;
  meaning?: string;
  example?: string;
  word?: string;
  en?: string;
  vi?: string;
  order?: number;
  index?: number;
  rank?: number;
  priority?: number;
  price?: number;
  originalPrice?: number;
  maxReduce?: number;
  amount?: number;
  cost?: number;
  gold?: number;
  diamond?: number;
  diamonds?: number;
  xp?: number;
  requiredXP?: number;
  nextLevelXp?: number;
  rewardGold?: number;
  rewardXP?: number;
  point?: number;
  points?: number;
  score?: number;
  maxScore?: number;
  passingScore?: number;
  grade?: number | string;
  duration?: number | string;
  durationMinutes?: number;
  size?: number | string;
  progress?: number;
  target?: number;
  current?: number;
  count?: number;
  total?: number;
  limit?: number;
  page?: number;
  lastPage?: number;
  maxParticipants?: number;
  start?: number | string | Date;
  end?: number | string | Date;
  startDate?: string | Date;
  endDate?: string | Date;
  startTime?: string | Date;
  endTime?: string | Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  dueDate?: string | Date;
  deadline?: string | Date;
  isActive?: boolean;
  isCompleted?: boolean;
  isCorrect?: boolean;
  isFeatured?: boolean;
  isLocked?: boolean;
  isPublished?: boolean;
  isEquipped?: boolean;
  isOwned?: boolean;
  isClaimed?: boolean;
  autoRecord?: boolean;
  allowChat?: boolean;
  checked?: boolean;
  active?: boolean;
  unread?: boolean;
  read?: boolean;
  isRead?: boolean;
  isText?: boolean;
  isOpen?: boolean;
  isProcessing?: boolean;
  disabled?: boolean;
  stats?: SmartStats;
  theme?: SmartTheme;
  detail?: SmartAuditDetail;
  criteria?: { type?: string; value?: number };
  rewards?: SmartRecord;
  config?: SmartRecord;
  liveConfig?: SmartRecord;
  examConfig?: SmartRecord;
  equipped?: Record<string, string | null | undefined>;
  equippedPet?: SmartRecord | null;
  author?: SmartRecord;
  user?: SmartRecord;
  student?: SmartRecord;
  tutor?: SmartRecord;
  tutorId?: SmartRecord;
  teacher?: SmartRecord;
  requester?: SmartRecord;
  recipient?: SmartRecord;
  baseCourseId?: SmartRecord;
  courseId?: SmartRecord;
  unitId?: SmartRecord;
  lessonId?: SmartRecord;
  refId?: string;
  data?: SmartRecord[];
  ranking?: SmartRecord[];
  items?: SmartRecord[];
  units?: SmartRecord[];
  lessons?: SmartRecord[];
  activities?: SmartRecord[];
  questions?: SmartRecord[];
  options?: SmartRecord[];
  pairs?: SmartRecord[];
  videos?: SmartRecord[];
  transcript?: TranscriptLine[];
  phonetics?: SmartRecord[];
  meanings?: SmartRecord[];
  definitions?: SmartRecord[];
  schedule?: SmartRecord[];
  scheduleText?: string;
  students?: Array<SmartRecord | string>;
  friends?: SmartRecord[];
  badges?: SmartRecord[];
  inventory?: SmartRecord[];
  permissions?: string[];
  tags?: string[];
  images?: string[];
  examples?: string[];
  benefits?: string[];
  giftItems?: string[];
  materials?: string[];
  messages?: SmartRecord[];
  comments?: SmartRecord[];
  likes?: string[];
  history?: SmartRecord[];
  actorName?: string;
  allowMic?: boolean;
  assignmentTitle?: string;
  attendance?: number[];
  bgImage?: string;
  competitionName?: string;
  courseEarned?: SmartRecord | boolean;
  earned?: SmartRecord | boolean;
  unitEarned?: SmartRecord | boolean;
  evolution?: Array<{ level: number; name: string; image: string }>;
  excerpt?: string;
  handbookItems?: string[];
  isSystem?: boolean;
  leftContent?: string;
  rightContent?: string;
  mediaUrl?: string;
  myResult?: { rank?: number; score?: number; time?: string; accuracy?: number };
  originalId?: string;
  quiz?: SmartRecord;
  reporterId?: SmartRecord | string;
  sender?: string;
  slot?: string;
  src?: string;
  streak?: number;
  studentId?: SmartRecord | string;
  targetField?: string;
  targetIndex?: number;
  topicImage?: string;
  totalLessons?: number;
  totalParticipants?: number;
  uniqueId?: string;
  unlocked?: boolean;
  userId?: SmartRecord | string;
  videoId?: string;
  views?: number;
  partOfSpeech?: string;
  snapshot?: { content?: string; author?: string };
  style?: string;
  _source?: string;
  value?: number | string;
}

export type ApiPayload = SmartRecord | Record<string, unknown> | FormData;

export function getApiErrorMessage(
  err: unknown,
  fallback = "Đã có lỗi xảy ra",
): string {
  if (typeof err === "object" && err !== null) {
    if ("response" in err) {
      const resp = (err as { response?: unknown }).response;
      if (typeof resp === "object" && resp !== null && "data" in resp) {
        const data = (resp as { data?: unknown }).data;
        if (typeof data === "object" && data !== null && "message" in data) {
          const msg = (data as { message?: unknown }).message;
          if (Array.isArray(msg) && msg.length > 0) return String(msg[0]);
          if (typeof msg === "string" && msg.trim()) return msg;
        }
      }
    }
    if (
      "message" in err &&
      typeof (err as { message?: unknown }).message === "string"
    ) {
      return (err as { message: string }).message;
    }
  }
  return fallback;
}
