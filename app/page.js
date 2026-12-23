import Icon from "../components/Icons.js";
import {
  CleaningCounter,
  ShowcaseModalImage,
} from "../components/ClientWidgets.js";
import FaqAccordion from "../components/FaqAccordion.js";

const changes = [
  ["객실마다 연락해", "일정과 완료 확인", "한 화면에서", "진행 상태 확인"],
  ["체크인 직전에", "현장 문제 발견", "청소 중", "사진과 이슈 기록"],
  ["청소와 침구 일정이", "따로 움직임", "같은 체크인 일정에 맞춰", "함께 준비"],
];
const operationRoles = [
  ["calendar", "데스크", "일정·요청"],
  ["supply", "배달팀", "침구·물품 이동"],
  ["linen", "배급팀", "객실 준비"],
  ["broom", "클리너", "객실 정비"],
  ["checklist", "관리감독", "완료 검수"],
  ["receipt", "수거팀", "침구 회수"],
  ["laundry", "세탁팀", "세탁·재준비"],
];
const processSteps = [
  ["사전 상담", "현재 운영 방식과 필요 업무 확인"],
  ["업무 범위 논의", "객실 수·일정·요청사항 조율"],
  ["현장 조율", "현장 흐름과 인력 배치 조정", "약 2개월 소요"],
  ["최종 확정 및 운영 시작", "운영 조건과 계약 확정"],
];
const faqs = [
  [
    "어떤 숙소를 맡길 수 있나요?",
    "숙소 위치, 객실 수, 구조와 운영 일정을 확인한 뒤 안내합니다. 여러 객실을 운영하는 호스트도 상담할 수 있습니다.",
  ],
  [
    "청소가 끝났는지는 어떻게 확인하나요?",
    "관리 화면에서 객실별 완료 상태, 사진과 체크리스트를 확인할 수 있습니다.",
  ],
  [
    "비품이나 시설 문제가 발견되면 어떻게 하나요?",
    "발견 내용을 사진과 기록으로 공유합니다. 필요한 경우 가능한 현장 조치나 AS 일정 조율 범위를 안내합니다.",
  ],
  [
    "일정이 변경되면 대응할 수 있나요?",
    "변경 일정과 현장 인력 상황을 확인한 뒤 가능한 범위를 안내합니다. 모든 변경에 즉시 대응하는 것을 보장하지는 않습니다.",
  ],
  [
    "비용은 어떻게 정해지나요?",
    "숙소 위치, 객실 수와 구조, 작업 범위와 일정에 따라 정액제 또는 건별제로 협의합니다.",
  ],
];
const showcaseImages = {
  dashboard: "/assets/images/landing/dashboard.jpg",
  cleanerReport: "/assets/images/landing/cleaner-report.jpg",
  butlerTasks: "/assets/images/landing/butler-tasks.jpg",
  settlement: "/assets/images/landing/settlement.jpg",
};

function ShowcaseImage({ type, title }) {
  return <ShowcaseModalImage src={showcaseImages[type]} title={title} />;
}

function ProductScreen({ type, title, label, className = "" }) {
  return (
    <figure className={`product-screen screen-${className}`}>
      {label && <span className="screen-label">{label}</span>}
      <div className="product-screen-frame">
        <ShowcaseImage type={type} title={title} />
      </div>
    </figure>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        본문으로 건너뛰기
      </a>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#hero" aria-label="Tenacierge 홈">
            <span className="brand-mark">T</span>
            <span>
              Tenacierge<small>HOSPITALITY OPERATIONS</small>
            </span>
          </a>
          <nav aria-label="주요 메뉴">
            <a href="#solutions">서비스 소개</a>
            <a href="#process">도입 안내</a>
            <a href="#faq">자주 묻는 질문</a>
          </nav>
          <a className="header-cta" href="#quote">
            상담하기 <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>
      <main id="main-content">
        <section id="hero" className="full-band hero-band">
          <img
            className="hero-photo"
            src="/assets/images/landing/contact-bg-room.png"
            alt=""
            fetchPriority="high"
            width="1672"
            height="941"
          />
          <div className="section-inner hero">
            <div className="hero-copy">
              <p className="eyebrow hero-audience">
                <span /> THOUGHTFUL CARE, EVERY STAY
              </p>
              <h1>
                체크아웃 후<br />
                다음 체크인까지,
                <br />
                <em>빈틈없이.</em>
              </h1>
              <p className="hero-lead">
                숙소 현장을 대신 챙깁니다.
                <br />
                청소·침구·검수·현장 이슈를 한 흐름으로 처리하고,
                <br className="desktop-break" /> 진행 상황은 기록으로 남깁니다.
              </p>
              <div className="hero-actions">
                <a className="btn primary" href="#quote">
                  우리 숙소도 가능한지 확인하기{" "}
                  <span aria-hidden="true">↗</span>
                </a>
                <a className="text-link" href="#evidence">
                  실제 관리 화면 보기 <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
            <div className="hero-foot">
              <span>단기숙박 숙소 현장 운영</span>
              <a href="#records">
                운영을 더 자세히 <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </section>
        <section id="solutions" className="full-band changes-band">
          <div className="section-inner compact-section">
            <p className="section-label">01 — A BETTER WAY TO HOST</p>
            <h2>
              호스트가 직접 확인하던 일이
              <br />
              이렇게 줄어듭니다.
            </h2>
            <div className="change-list">
              {changes.map(
                ([beforeTop, beforeBottom, afterTop, afterBottom], index) => (
                  <article className="change-row" key={beforeTop}>
                    <span className="row-index">0{index + 1}</span>
                    <p className="change-before">
                      {beforeTop}
                      <br />
                      <strong>{beforeBottom}</strong>
                    </p>
                    <span className="change-arrow" aria-hidden="true">
                      →
                    </span>
                    <p className="change-after">
                      {afterTop}
                      <br />
                      <strong>{afterBottom}</strong>
                    </p>
                  </article>
                ),
              )}
            </div>
          </div>
        </section>
        <section id="evidence" className="full-band operations-story">
          <div className="section-inner operations-journey">
            <section
              id="services"
              className="anchor-target journey-flow"
              data-operation-process
            >
              <header className="journey-heading">
                <p className="section-label">02 — CONNECTED OPERATIONS</p>
                <p className="section-kicker">한 객실의 운영 흐름</p>
                <h2>한 객실이 준비되고, 확인되고, 기록되는 방식</h2>
                <p>
                  체크아웃 일정이 들어오면 일곱 역할이 객실을 이어받고, 현장의
                  모든 변화는 다음 체크인 전까지 한 기록으로 연결됩니다.
                </p>
              </header>

              <div
                className="relay-diagram"
                aria-label="7개 역할이 배급, 클리닝, 검수로 이어지는 과정"
              >
                <div className="relay-groups" aria-hidden="true">
                  <span>배급</span>
                  <span>클리닝</span>
                  <span>검수</span>
                </div>
                <div className="relay-roles">
                  {operationRoles.map(([icon, role, detail], index) => (
                    <div className="relay-role" key={role}>
                      <Icon name={icon} />
                      <strong>{role}</strong>
                      <span>{detail}</span>
                      {index < operationRoles.length - 1 && (
                        <i aria-hidden="true">→</i>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div
                className="relay-mobile"
                aria-label="배급, 클리닝, 검수 역할 그룹"
              >
                {[
                  ["배급", operationRoles.slice(0, 3)],
                  ["클리닝", operationRoles.slice(3, 4)],
                  ["검수", operationRoles.slice(4)],
                ].map(([group, roles]) => (
                  <div className="relay-mobile-group" key={group}>
                    <strong>{group}</strong>
                    <div>
                      {roles.map(([icon, role], index) => (
                        <span key={role}>
                          <Icon name={icon} />
                          <b>{role}</b>
                          {index < roles.length - 1 && (
                            <i aria-hidden="true">→</i>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="journey-evidence dashboard-evidence feature-layout">
                <div className="feature-copy">
                  <p className="section-label">ONE CONNECTED VIEW</p>
                  <h3>
                    객실별 일정과
                    <br /> 진행 상태를
                    <br /> 한 화면에서.
                  </h3>
                  <p>
                    일정 확인부터 침구 재준비까지 업무별 담당자가 다음 역할에
                    객실을 인계하며, 호스트도 객실별 진행 현황을 확인할 수
                    있습니다.
                  </p>
                  <a className="inline-link" href="#quote">
                    우리 숙소의 운영도 상담하기{" "}
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
                <ProductScreen
                  type="dashboard"
                  title="객실별 일정과 진행 상태"
                  className="overview"
                />
              </div>

              <div className="management-proof">
                <div className="journey-subheading">
                  <p className="section-label">실시간 진행 관리</p>
                  <h3>
                    누가 맡았고 어디까지 끝났는지,
                    <br />
                    완료 사진까지 한눈에 봅니다.
                  </h3>
                  <p>
                    담당자 배정부터 청소·검수 상태, 완료 사진까지 한 흐름으로
                    확인합니다.
                  </p>
                </div>
                <div className="management-screens">
                  <div>
                    <p className="screen-context">
                      담당자 배정 · 청소·검수 상태
                    </p>
                    <ProductScreen
                      type="butlerTasks"
                      title="객실별 담당자와 진행 상태"
                      className="progress"
                    />
                  </div>
                  <div>
                    <p className="screen-context">완료 사진</p>
                    <ProductScreen
                      type="cleanerReport"
                      title="완료 사진과 체크리스트 확인 화면"
                      className="completion-report"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section
              id="operations"
              className="anchor-target foundation-section"
            >
              <p className="section-label">현장을 받치는 두 가지</p>
              <div className="foundation-grid">
                <article className="foundation-item people-foundation">
                  <span className="foundation-context">클리너 풀</span>
                  <strong>약 60명</strong>
                  <p>객실 일정과 업무량에 맞춰 필요한 클리너를 배정합니다.</p>
                </article>
                <article
                  id="laundry"
                  className="anchor-target foundation-item laundry-foundation"
                >
                  <div className="washer-visual" aria-hidden="true">
                    <div className="washer-drum">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                  <div>
                    <strong>
                      세탁실 · 세탁공장 ·<br />
                      특수오염처리공정
                    </strong>
                    <p>
                      수거한 침구를 자체 처리하고, 일반 세탁이 어려운 오염은
                      별도 공정으로 분리합니다.
                    </p>
                  </div>
                </article>
              </div>
            </section>

            <section className="record-conclusion feature-layout">
              <header className="feature-copy">
                <p className="section-label">EVERY DETAIL, DOCUMENTED</p>
                <h3>
                  운영은 객실별
                  <br /> 기록으로 남습니다.
                </h3>
                <p>
                  일정, 완료 사진, 검수, 특이사항, 이용 내역과 비용 내역을 한
                  객실의 기록에서 확인합니다.
                </p>
              </header>
              <ProductScreen
                type="settlement"
                title="숙소별 작업·이용·비용 내역"
                className="billing"
              />
            </section>
          </div>
        </section>
        <section id="records" className="full-band records-band">
          <div className="section-inner records-section">
            <CleaningCounter />
          </div>
        </section>
        <section id="process" className="full-band process-band">
          <div className="section-inner process-section">
            <p className="section-label">03 — GETTING STARTED</p>
            <p className="section-kicker">시작 절차</p>
            <h2>도입 전 운영 조건부터 맞춥니다.</h2>
            <p className="section-copy">
              숙소마다 구조와 운영 방식이 달라, 실제 현장 흐름과 업무 범위를
              먼저 조율합니다.
            </p>
            <ol className="process-steps">
              {processSteps.map(([title, body, note], index) => (
                <li key={title}>
                  <span className="process-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <strong>
                      <span className="sr-only">{index + 1}단계 </span>
                      {title}
                    </strong>
                    {note && <small>{note}</small>}
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="pricing-note">
              <span className="pricing-note-label">요금 기준</span>
              <p>
                정액제 또는 건별제로 운영하며, 거리·물량·방 크기 등에 따라
                비용이 달라집니다.
              </p>
            </div>
          </div>
        </section>
        <section id="faq" className="full-band faq-band">
          <div className="section-inner faq-section">
            <div className="faq-heading">
              <p className="section-label">04 — GOOD TO KNOW</p>
              <h2>
                궁금한 점을
                <br /> 먼저 살펴보세요.
              </h2>
              <p>자주 묻는 질문</p>
            </div>
            <FaqAccordion items={faqs} />
          </div>
        </section>
        <section id="quote" className="full-band quote-band">
          <div className="section-inner quote">
            <p className="section-label dark-label">상담 안내</p>
            <h2>
              우리 숙소도 맡길 수 있는지
              <br />
              확인해 보세요.
            </h2>
            <p>
              숙소 위치와 객실 수만 알려주시면 가능 범위를 빠르게 안내드립니다.
            </p>
            <div className="quote-actions">
              <button
                className="quote-action primary t-press"
                type="button"
                disabled
              >
                카카오톡 문의
              </button>
              <button
                className="quote-action secondary t-press"
                type="button"
                disabled
              >
                전화 문의
              </button>
            </div>
            <p className="contact-note">문의 채널은 현재 준비 중입니다.</p>
          </div>
        </section>
      </main>
      <footer className="site-footer section-inner">
        <a className="brand" href="#hero">
          Tenacierge<span className="footer-dot">.</span>
        </a>
        <p>숙소 운영의 빈틈을 채우는 파트너.</p>
        <a href="#hero">
          맨 위로 <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </>
  );
}
