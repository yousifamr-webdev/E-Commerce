import React from "react";

type LoaderSize = "sm" | "md" | "lg";

const SIZE_MAP: Record<
  LoaderSize,
  { outer: string; inner: string; mark: string }
> = {
  sm: { outer: "size-10", inner: "inset-1", mark: "size-5" },
  md: { outer: "size-14", inner: "inset-1.5", mark: "size-7" },
  lg: { outer: "size-18", inner: "inset-2", mark: "size-9" },
};

/** Grabit "g" monogram with right hook tail trimmed so the letterform sits dead-center. */
const CENTERED_MONOGRAM_PATH =
  "M295.5 1339.8C294.9 1339.7 292.8 1339.5 290.8 1339.3C256.4 1335.8 229.3 1315.8 221.8 1288.5C215.7 1266.1 221.0 1243.2 235.8 1228.4C255.5 1208.7 286.2 1200.1 347.4 1197.3C351.7 1197.1 354.6 1196.8 354.8 1196.6C355.4 1196.1 355.5 1157.5 355.0 1157.1C354.8 1157.0 352.4 1159.2 349.7 1161.9C337.6 1174.1 324.7 1179.7 306.0 1181.0C278.2 1183.0 250.3 1170.3 232.0 1147.1C214.2 1124.8 209.1 1088.5 219.3 1058.3C227.0 1035.6 245.9 1015.1 266.8 1006.9C285.1 999.6 310.9 998.7 326.6 1004.8C335.6 1008.3 343.1 1013.1 350.4 1020.2C352.7 1022.5 354.7 1024.3 354.9 1024.2C355.0 1024.0 355.2 1021.1 355.3 1017.7C355.5 1009.5 356.5 1007.4 361.2 1005.1L363.1 1004.1L380.0 1004.0C399.8 1003.9 399.3 1003.8 402.7 1007.3C405.9 1010.6 405.6 1000.1 405.6 1103.5C405.6 1160.1 405.7 1194.9 405.6 1195.4L405.6 1236.0L405.1 1245.5C404.1 1254.9 402.7 1263.2 401.1 1269.5C390.7 1309.7 363.0 1333.1 319.0 1339.2C315.3 1339.7 298.0 1340.1 295.5 1339.8ZM311.9 1295.8C336.3 1292.6 351.4 1274.9 355.0 1245.0C355.5 1240.2 356.0 1240.5 348.0 1240.8C293.1 1242.7 271.0 1250.4 269.4 1268.3C267.8 1286.7 286.7 1299.0 311.9 1295.8ZM319.4 1135.8C346.2 1130.7 361.9 1102.2 352.8 1075.2C348.9 1063.4 339.1 1052.8 328.1 1048.2C307.0 1039.5 282.5 1047.7 271.7 1066.9C258.5 1090.3 267.0 1120.6 290.1 1132.2C297.9 1136.1 310.0 1137.6 319.4 1135.8Z";

interface GrabitLoaderProps {
  size?: LoaderSize;
  label?: string;
  fullPage?: boolean;
  className?: string;
}

/** Branded Grabit loader featuring dual green/yellow rings around a centered "g" monogram. */
export default function GrabitLoader({
  size = "md",
  label,
  fullPage = false,
  className = "",
}: GrabitLoaderProps) {
  const s = SIZE_MAP[size];

  const spinner = (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex flex-col items-center justify-center gap-3 ${className}`.trim()}
    >
      <div className={`relative flex items-center justify-center ${s.outer}`}>
        {/* Outer brand green ring */}
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#EBF4EF] border-t-primary"
        />
        {/* Inner sun-yellow counter-rotating accent arc */}
        <span
          aria-hidden="true"
          className={`absolute animate-[spin_1.4s_linear_infinite_reverse] rounded-full border-2 border-transparent border-b-[#F8D54B] ${s.inner}`}
        />
        {/* Dead-center trimmed Grabit monogram */}
        <svg
          viewBox="132 992 356 356"
          aria-hidden="true"
          className={`animate-pulse ${s.mark}`}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="#116B43"
            fillRule="evenodd"
            d={CENTERED_MONOGRAM_PATH}
          />
        </svg>
      </div>

      {label ? (
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
      ) : (
        <span className="sr-only">Loading...</span>
      )}
    </div>
  );

  if (!fullPage) return spinner;

  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center">
      {spinner}
    </div>
  );
}
