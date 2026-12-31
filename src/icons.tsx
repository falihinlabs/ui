import type { SVGProps } from "react";

function Svg(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props} />;
}

export function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M6 9l6 6 6-6" /></Svg>;
}

export function ChevronLeftIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M15 6l-6 6 6 6" /></Svg>;
}

export function ChevronRightIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M9 6l6 6-6 6" /></Svg>;
}

export function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M5 12l5 5 9-10" /></Svg>;
}

export function SearchIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Svg>;
}

export function CopyIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></Svg>;
}

export function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M6 6l12 12M18 6L6 18" /></Svg>;
}

export function InfoIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Svg>;
}

export function CheckCircleIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></Svg>;
}

export function WarningIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M12 3l10 18H2L12 3z" /><path d="M12 10v4M12 17.5h.01" /></Svg>;
}

export function DangerIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></Svg>;
}

export function ArrowUpIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M12 19V5M6 11l6-6 6 6" /></Svg>;
}

export function ArrowDownIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M12 5v14M6 13l6 6 6-6" /></Svg>;
}

export function SortIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4" /></Svg>;
}

export function ColumnsIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16M15 4v16" /></Svg>;
}

export function DownloadIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></Svg>;
}

export function EyeOffIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 8.5 4 9.5 6a14 14 0 0 1-2.7 3.4M6.5 7.6A14 14 0 0 0 2.5 12c1 2 4.5 6 9.5 6 1.5 0 2.8-.4 4-.9M9.9 9.9a3 3 0 0 0 4.2 4.2" /></Svg>;
}

export function EditIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" /></Svg>;
}

export function TrashIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></Svg>;
}

export function ExternalIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></Svg>;
}

export function EyeIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Svg>;
}

export function PlusIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M12 5v14M5 12h14" /></Svg>;
}

export function MinusIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M5 12h14" /></Svg>;
}

export function CalendarIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Svg>;
}

export function UploadIcon(props: SVGProps<SVGSVGElement>) {
  return <Svg {...props}><path d="M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></Svg>;
}
