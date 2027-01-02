import { useNavigate } from 'react-router-dom';
import '../styles/landing.css';

const CHIP_BASE = {
  position: 'absolute',
  padding: '8px 13px',
  borderRadius: '20px',
  background: '#FFFFFF',
  boxShadow: '0 8px 20px rgba(49,87,224,.18)',
  fontSize: '13px',
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  gap: '7px',
};

const CHIP_DOT = {
  width: '9px',
  height: '9px',
  borderRadius: '50%',
};

export function SplashPage() {
  const navigate = useNavigate();

  return (
    <div className="nv-landing-page">
      <div
        className="nv-landing"
        style={{
          width: '390px',
          height: '844px',
          position: 'relative',
          overflow: 'hidden',
          background: '#E9EEFF',
          color: '#0A1024',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 390 844"
          width="390"
          height="844"
          fill="none"
          style={{ position: 'absolute', left: 0, top: 0 }}
        >
          <path
            d="M-20 620C110 560 240 700 420 590M-20 780L420 720M90 520L60 860M310 520L350 860"
            stroke="#FFFFFF"
            strokeWidth="18"
          />
          <path d="M-20 700C100 660 190 820 420 760" stroke="#A9DDF0" strokeWidth="30" />
          <circle cx="80" cy="640" r="70" fill="#C9B8FF" />
          <circle cx="330" cy="760" r="80" fill="#A5F0E4" />
          <path
            d="M-20 190C90 150 130 90 240 110S370 60 420 20"
            stroke="#BFE9F2"
            strokeWidth="34"
          />
          <path
            d="M118 265L262 288L258 390L122 380ZM320 290L400 280L400 400L322 405ZM-10 140L58 132L64 225L-10 232Z"
            fill="#DCE3FF"
          />
          <g stroke="#FFFFFF">
            <path d="M-20 120L410 60" strokeWidth="14" />
            <path d="M-20 250C100 230 250 300 410 260" strokeWidth="18" />
            <path d="M-20 400L410 440" strokeWidth="14" />
            <path d="M70 -20L110 540" strokeWidth="12" />
            <path d="M300 -20C270 150 340 300 290 540" strokeWidth="16" />
            <path d="M190 -20L170 180L60 330L40 540" strokeWidth="7" />
            <path d="M-20 30L200 190L410 370" strokeWidth="7" />
          </g>
          <ellipse
            className="ring"
            cx="195"
            cy="341"
            rx="92"
            ry="28"
            stroke="#416BFF"
            strokeWidth="2"
          />
          <ellipse
            className="ring"
            cx="195"
            cy="341"
            rx="92"
            ry="28"
            stroke="#8B52FF"
            strokeWidth="2"
            style={{ animationDelay: '1.8s' }}
          />
          <path
            className="way"
            d="M40 490C50 420 150 470 175 420S150 370 195 341"
            stroke="#416BFF"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="40" cy="490" r="8" fill="#FFFFFF" stroke="#8B52FF" strokeWidth="4" />
        </svg>

        <div
          className="chip"
          style={{ ...CHIP_BASE, left: '24px', top: '96px', animationDelay: '-0s' }}
        >
          <span style={{ ...CHIP_DOT, background: '#8B52FF' }} />
          Kuliner
        </div>
        <div
          className="chip"
          style={{ ...CHIP_BASE, left: '284px', top: '150px', animationDelay: '-1.3s' }}
        >
          <span style={{ ...CHIP_DOT, background: '#14BFAF' }} />
          Kriya
        </div>
        <div
          className="chip"
          style={{ ...CHIP_BASE, left: '20px', top: '370px', animationDelay: '-2.2s' }}
        >
          <span style={{ ...CHIP_DOT, background: '#416BFF' }} />
          Fashion
        </div>
        <div
          className="chip"
          style={{ ...CHIP_BASE, left: '270px', top: '405px', animationDelay: '-3.1s' }}
        >
          <span style={{ ...CHIP_DOT, background: '#8B52FF' }} />
          Investor
        </div>

        <div
          className="logo"
          style={{
            position: 'absolute',
            left: '110px',
            top: '150px',
            width: '170px',
            height: '196px',
          }}
        >
          <svg
            role="img"
            aria-label="Logo NaviBiz"
            viewBox="370 170 260 300"
            width="170"
            height="196"
            style={{ display: 'block', overflow: 'visible' }}
          >
            <defs>
              <linearGradient
                id="lg"
                x1="400"
                y1="430"
                x2="615"
                y2="200"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="#8B52FF" />
                <stop offset=".5" stopColor="#416BFF" />
                <stop offset="1" stopColor="#25E6D2" />
              </linearGradient>
              <linearGradient id="sh" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset=".5" stopColor="#fff" stopOpacity=".6" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <clipPath id="cp">
                <path d="M547 197C530 187 510 181 487 181C426 181 377 229 377 290C377 335 440 395 496 459C530 416 565 355 583 304L608 327L619 224L527 260L558 287L533 319C518 338 502 347 482 347C451 347 426 322 426 290C426 257 453 231 485 231C494 231 503 232 511 235Z" />
              </clipPath>
              <mask
                id="mk"
                maskUnits="userSpaceOnUse"
                x="340"
                y="140"
                width="320"
                height="360"
              >
                <path
                  className="draw"
                  pathLength="1"
                  d="M534 212C520 205 503 202 486 202C434 202 398 242 398 290C398 340 455 400 492 410C530 395 562 325 585 270"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="124"
                />
              </mask>
            </defs>
            <g className="all">
              <g mask="url(#mk)">
                <path
                  fill="url(#lg)"
                  d="M547 197C530 187 510 181 487 181C426 181 377 229 377 290C377 335 440 395 496 459C530 416 565 355 583 304L558 287L533 319C518 338 502 347 482 347C451 347 426 322 426 290C426 257 453 231 485 231C494 231 503 232 511 235Z"
                />
              </g>
              <path
                className="arrow"
                fill="url(#lg)"
                d="M527 260L619 224L608 327L583 304L558 287Z"
              />
              <path
                className="whole"
                fill="url(#lg)"
                d="M547 197C530 187 510 181 487 181C426 181 377 229 377 290C377 335 440 395 496 459C530 416 565 355 583 304L608 327L619 224L527 260L558 287L533 319C518 338 502 347 482 347C451 347 426 322 426 290C426 257 453 231 485 231C494 231 503 232 511 235Z"
              />
              <g clipPath="url(#cp)">
                <g className="shine">
                  <rect x="270" y="160" width="80" height="320" fill="url(#sh)" />
                </g>
              </g>
              <path
                className="comet"
                pathLength="1"
                d="M534 212C520 205 503 202 486 202C434 202 398 242 398 290C398 340 455 400 492 410C530 395 562 325 585 270"
                fill="none"
                stroke="#F3F6FF"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle className="pinDot" cx="496" cy="448" r="11" fill="#25E6D2" />
            </g>
          </svg>
        </div>

        <div
          style={{
            position: 'absolute',
            left: '14px',
            right: '14px',
            bottom: '14px',
            height: '286px',
            boxSizing: 'border-box',
            padding: '24px 22px',
            borderRadius: '34px',
            background:
              'linear-gradient(160deg,rgba(255,255,255,.62),rgba(255,255,255,.38))',
            WebkitBackdropFilter: 'blur(14px) saturate(1.5)',
            backdropFilter: 'blur(14px) saturate(1.5)',
            border: '1.5px solid rgba(255,255,255,.95)',
            color: '#323C8C',
            boxShadow: '0 18px 44px rgba(49,87,224,.18),inset 0 1px 0 #FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            textAlign: 'center',
          }}
        >
          <div
            className="in"
            style={{
              fontSize: '48px',
              lineHeight: 1.1,
              fontWeight: 800,
              letterSpacing: '-1.8px',
              animationDelay: '.3s',
            }}
          >
            <span className="ch">N</span>
            <span className="ch" style={{ animationDelay: '.1s' }}>
              a
            </span>
            <span className="ch" style={{ animationDelay: '.2s' }}>
              v
            </span>
            <span className="ch" style={{ animationDelay: '.3s' }}>
              i
            </span>
            <span className="ch" style={{ animationDelay: '.4s' }}>
              B
            </span>
            <span className="ch" style={{ animationDelay: '.5s' }}>
              i
            </span>
            <span className="ch" style={{ animationDelay: '.6s' }}>
              z
            </span>
          </div>
          <h1
            className="in"
            style={{
              margin: 0,
              fontSize: '22px',
              lineHeight: 1.3,
              fontWeight: 800,
              animationDelay: '.5s',
            }}
          >
            Temukan arah bisnismu
          </h1>
          <p
            className="in"
            style={{
              margin: 0,
              fontSize: '15px',
              lineHeight: 1.55,
              fontWeight: 500,
              color: '#454F80',
              animationDelay: '.65s',
            }}
          >
            Kelola UMKM dan temukan peluang investasi di Kabupaten Bandung.
          </p>
          <div
            className="in"
            style={{
              marginTop: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              animationDelay: '.8s',
            }}
          >
            <button
              type="button"
              className="cta"
              onClick={() => navigate('/login')}
              style={{
                position: 'relative',
                overflow: 'hidden',
                width: '100%',
                height: '58px',
                padding: 0,
                border: 0,
                borderRadius: '29px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(100deg,#7040E8,#3157E0)',
                boxShadow: '0 10px 24px rgba(65,107,255,.32)',
                color: '#FFFFFF',
                font: "800 18px 'Plus Jakarta Sans',sans-serif",
                letterSpacing: '-.3px',
              }}
            >
              <span>Mulai Sekarang</span>
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  right: '7px',
                  top: '7px',
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg
                  className="nudge"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#3157E0"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </span>
              <span
                className="gleam"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '-90px',
                  top: 0,
                  width: '60px',
                  height: '58px',
                  background:
                    'linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent)',
                }}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
