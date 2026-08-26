import React from 'react';
import {
  Terminal,
  Code2,
  FileCode,
  Globe,
  FileText,
  Braces,
  Database,
  Search,
  Play,
  Hourglass,
  Home,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  Upload,
  Download,
  GitBranch,
  GitCommit,
  GitCompare,
  Blocks,
  Gamepad2,
  FileEdit,
  BookOpen,
  Scale,
  Settings,
  X,
  Check,
  CheckCheck,
  CheckCircle2,
  Copy,
  Pin,
  Ban,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Maximize2,
  Minimize2,
  Keyboard,
  Sparkles,
  Shield,
  ShieldCheck,
  Lock,
  HardDrive,
  Plus,
  Minus,
  History,
  Star,
  Volume2,
  Archive,
  Table,
  Library,
  ExternalLink,
  Edit3,
  Trash2,
  AlignLeft,
  Bot,
  Cpu,
  RefreshCw,
  Info,
  HelpCircle,
  Save,
  File,
  CornerDownRight,
  ChevronLeft,
  Sliders,
  Type,
  VolumeX,
  Palette,
  Eye,
  CheckSquare,
  Activity,
  Layers,
  Wand2,
  Binary,
  SplitSquareVertical,
  SlidersHorizontal,
  Tags,
  FileSearch,
} from 'lucide-react';
import { SupportedLanguage } from '../types';

export function DynamicIcon({
  name,
  className = 'w-4 h-4',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'palette':
      return <Palette className={className} />;
    case 'regex':
    case 'binary':
      return <Binary className={className} />;
    case 'todo':
    case 'check_square':
      return <CheckSquare className={className} />;
    case 'metrics':
    case 'activity':
      return <Activity className={className} />;
    case 'eye':
    case 'preview':
      return <Eye className={className} />;
    case 'wand':
    case 'wand2':
    case 'auto_fix_high':
      return <Wand2 className={className} />;
    case 'format_paint':
      return <Palette className={className} />;
    case 'tags':
    case 'tag':
      return <Tags className={className} />;
    case 'split':
      return <SplitSquareVertical className={className} />;
    case 'filter':
      return <SlidersHorizontal className={className} />;
    case 'file_search':
      return <FileSearch className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'javascript':
    case 'typescript':
      return <FileCode className={className} />;
    case 'code_blocks':
    case 'extension':
    case 'extensions':
      return <Blocks className={className} />;
    case 'html':
      return <Globe className={className} />;
    case 'css':
      return <FileText className={className} />;
    case 'data_object':
    case 'braces':
      return <Braces className={className} />;
    case 'description':
    case 'article':
      return <FileText className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'search':
      return <Search className={className} />;
    case 'play_arrow':
    case 'play':
      return <Play className={className} />;
    case 'hourglass_top':
    case 'hourglass':
      return <Hourglass className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'folder':
      return <Folder className={className} />;
    case 'folder_open':
    case 'file_open':
      return <FolderOpen className={className} />;
    case 'create_new_folder':
      return <FolderPlus className={className} />;
    case 'note_add':
      return <FilePlus className={className} />;
    case 'upload_file':
    case 'upload':
      return <Upload className={className} />;
    case 'download':
      return <Download className={className} />;
    case 'branch':
    case 'git_branch':
      return <GitBranch className={className} />;
    case 'commit':
    case 'git_commit':
      return <GitCommit className={className} />;
    case 'difference':
    case 'git_compare':
      return <GitCompare className={className} />;
    case 'sports_esports':
    case 'gamepad':
      return <Gamepad2 className={className} />;
    case 'edit_note':
    case 'note':
      return <FileEdit className={className} />;
    case 'menu_book':
    case 'book':
      return <BookOpen className={className} />;
    case 'gavel':
    case 'legal':
      return <Scale className={className} />;
    case 'settings':
      return <Settings className={className} />;
    case 'close':
      return <X className={className} />;
    case 'done':
      return <Check className={className} />;
    case 'done_all':
      return <CheckCheck className={className} />;
    case 'check_circle':
    case 'verified':
      return <CheckCircle2 className={className} />;
    case 'content_copy':
    case 'copy':
      return <Copy className={className} />;
    case 'push_pin':
    case 'pin':
      return <Pin className={className} />;
    case 'block':
      return <Ban className={className} />;
    case 'expand_less':
      return <ChevronUp className={className} />;
    case 'expand_more':
      return <ChevronDown className={className} />;
    case 'chevron_right':
      return <ChevronRight className={className} />;
    case 'chevron_left':
      return <ChevronLeft className={className} />;
    case 'expand_content':
    case 'maximize':
      return <Maximize2 className={className} />;
    case 'minimize':
      return <Minimize2 className={className} />;
    case 'keyboard':
      return <Keyboard className={className} />;
    case 'auto_awesome':
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'verified_user':
    case 'policy':
      return <ShieldCheck className={className} />;
    case 'lock':
      return <Lock className={className} />;
    case 'sd_storage':
    case 'storage':
      return <HardDrive className={className} />;
    case 'add':
    case 'plus':
    case 'add_box':
      return <Plus className={className} />;
    case 'remove':
    case 'minus':
      return <Minus className={className} />;
    case 'history':
      return <History className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'volume_up':
      return <Volume2 className={className} />;
    case 'volume_off':
      return <VolumeX className={className} />;
    case 'archive':
    case 'folder_zip':
      return <Archive className={className} />;
    case 'table_chart':
      return <Table className={className} />;
    case 'library_books':
      return <Library className={className} />;
    case 'open_in_new':
    case 'open_in_browser':
    case 'launch':
      return <ExternalLink className={className} />;
    case 'edit':
      return <Edit3 className={className} />;
    case 'delete':
      return <Trash2 className={className} />;
    case 'format_align_left':
      return <AlignLeft className={className} />;
    case 'smart_toy':
      return <Bot className={className} />;
    case 'memory':
      return <Cpu className={className} />;
    case 'refresh':
      return <RefreshCw className={className} />;
    case 'info':
      return <Info className={className} />;
    case 'help':
      return <HelpCircle className={className} />;
    case 'save':
      return <Save className={className} />;
    case 'subdirectory_arrow_right':
      return <CornerDownRight className={className} />;
    case 'tune':
    case 'sliders':
      return <Sliders className={className} />;
    case 'text_fields':
    case 'font':
      return <Type className={className} />;
    default:
      return <File className={className} />;
  }
}

export function FileTypeIcon({
  language,
  className = 'w-4 h-4',
}: {
  language?: SupportedLanguage | string;
  className?: string;
}) {
  switch (language) {
    case 'python':
      return <Code2 className={`${className} text-[#4edea3]`} />;
    case 'javascript':
      return <FileCode className={`${className} text-[#fcd34d]`} />;
    case 'typescript':
      return <FileCode className={`${className} text-[#60a5fa]`} />;
    case 'html':
      return <Globe className={`${className} text-[#f97316]`} />;
    case 'css':
      return <FileText className={`${className} text-[#38bdf8]`} />;
    case 'json':
      return <Braces className={`${className} text-[#fbbf24]`} />;
    case 'markdown':
      return <FileText className={`${className} text-[#93c5fd]`} />;
    case 'sql':
      return <Database className={`${className} text-[#c084fc]`} />;
    case 'cpp':
      return <Terminal className={`${className} text-[#38bdf8]`} />;
    case 'rust':
      return <Shield className={`${className} text-[#f87171]`} />;
    default:
      return <File className={`${className} text-[#9ca3af]`} />;
  }
}
