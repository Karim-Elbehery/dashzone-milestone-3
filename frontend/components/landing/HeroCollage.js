"use client";

import { useEffect, useState } from "react";
import BrandMark from "@/components/BrandMark";
import Icon from "@/components/partner/Icon";
import s from "@/app/landing.module.css";

const CYCLE = 4200;

const SCENES = [
  { id: "customer", label: "Customer", path: "/customer/orders" },
  { id: "partner", label: "Partner", path: "/partner/products" },
  { id: "rider", label: "Rider", path: "/rider/deliveries" },
  { id: "admin", label: "Admin", path: "/admin" },
];

function CustomerScene() {
  return (
    <div className={s.scene}>
      <div className={s.sceneHead}>
        <div>
          <p className={s.sceneKicker}>Order #6 · Ahmed Salem, Maadi</p>
          <p className={s.sceneTitle}>On the way to you</p>
        </div>
        <span className={s.chip} data-tone="info">
          <i /> Picked up
        </span>
      </div>
      <ol className={s.track}>
        {["Placed", "Preparing", "On the way", "Delivered"].map((step, index) => (
          <li key={step} data-state={index < 2 ? "done" : index === 2 ? "current" : "todo"}>
            <span />
            {step}
          </li>
        ))}
      </ol>
      <div className={s.receipt}>
        <div><span>Koshary El Tahrir</span><b>EGP 120.00</b></div>
        <div><span>Seif Pharmacy</span><b>EGP 30.00</b></div>
        <div><span>Delivery, 2 × Maadi</span><b>EGP 40.00</b></div>
        <div className={s.receiptTotal}><span>Total</span><b>EGP 190.00</b></div>
      </div>
      <div className={s.eta}>
        <Icon name="clock" size={15} /> Arrives in about <b>30 min</b>
      </div>
    </div>
  );
}

const BARS = [32, 46, 40, 62, 54, 70, 58, 82, 66, 88, 74, 96];

function PartnerScene() {
  return (
    <div className={s.scene}>
      <div className={s.sceneHead}>
        <div>
          <p className={s.sceneKicker}>Koshary El Tahrir · Maadi</p>
          <p className={s.sceneTitle}>Products</p>
        </div>
        <span className={s.fakeButton}><Icon name="plus" size={13} /> Add product</span>
      </div>
      <div className={s.rows}>
        {[
          ["Koshary Large", "Main Dishes", "60.00", null, true],
          ["Hawawshi", "Main Dishes", "50.00", null, true],
          ["Rice Pudding", "Desserts", "20.00", "25.00", true],
          ["Feteer", "Main Dishes", "80.00", null, false],
        ].map(([name, cat, price, old, on]) => (
          <div className={s.row} key={name}>
            <div>
              <b>{name}</b>
              <span>{cat}</span>
            </div>
            <div className={s.rowEnd}>
              {old && <s>{old}</s>}
              <b>EGP {price}</b>
              <span className={s.chip} data-tone={on ? "ok" : "muted"}>
                <i /> {on ? "Available" : "Hidden"}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className={s.chart}>
        <div className={s.chartHead}>
          <span>Delivered sales, September</span>
          <b>EGP 160.00</b>
        </div>
        <div className={s.bars} aria-hidden="true">
          {BARS.map((height, index) => (
            <i key={index} style={{ "--h": `${height}%`, "--d": `${index * 40}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function RiderScene() {
  return (
    <div className={s.scene}>
      <div className={s.sceneHead}>
        <div>
          <p className={s.sceneKicker}>Delivery #9 · Motorcycle MAA-1201</p>
          <p className={s.sceneTitle}>Koshary El Tahrir to Maadi</p>
        </div>
        <span className={s.chip} data-tone="ok">
          <i /> Available
        </span>
      </div>
      <div className={s.map} aria-hidden="true">
        <svg viewBox="0 0 400 150" preserveAspectRatio="none">
          <path className={s.mapStreet} d="M0 40 H400 M0 110 H400 M90 0 V150 M250 0 V150 M330 0 V150" />
          <path id="dz-route" className={s.mapRoute} d="M40 118 C 90 118, 90 40, 170 40 S 250 110, 300 110 S 345 52, 362 34" />
          <circle className={s.mapStart} cx="40" cy="118" r="6" />
          <circle className={s.mapEnd} cx="362" cy="34" r="7" />
          <circle className={s.mapRider} r="5">
            <animateMotion dur="5s" repeatCount="indefinite" rotate="auto">
              <mpath href="#dz-route" />
            </animateMotion>
          </circle>
        </svg>
      </div>
      <div className={s.legs}>
        <div><span>Picked up</span><b>18:20</b></div>
        <div><span>Order</span><b>#6</b></div>
        <div><span>Your share</span><b>EGP 16.00</b></div>
      </div>
      <span className={`${s.fakeButton} ${s.fakeButtonWide}`}>
        <Icon name="check" size={14} /> Mark as delivered
      </span>
    </div>
  );
}

function AdminScene() {
  return (
    <div className={s.scene}>
      <div className={s.sceneHead}>
        <div>
          <p className={s.sceneKicker}>Super Admin · Platform-wide</p>
          <p className={s.sceneTitle}>Platform overview</p>
        </div>
        <span className={s.chip} data-tone="info">
          <i /> Live
        </span>
      </div>
      <div className={s.miniStats}>
        <div><span>Active businesses</span><b>5</b></div>
        <div><span>Available riders</span><b>4</b></div>
        <div><span>Delivery zones</span><b>4</b></div>
      </div>
      <div className={s.rows}>
        <div className={s.row}>
          <div>
            <b>Zamalek Pharmacy</b>
            <span>Pharmacy · Zamalek</span>
          </div>
          <div className={s.rowEnd}>
            <span className={s.chip} data-tone="warn"><i /> Pending</span>
            <span className={s.fakeButtonSmall}>Approve</span>
          </div>
        </div>
        <div className={s.row}>
          <div>
            <b>Sweet Corner</b>
            <span>Hygiene violation · New Cairo</span>
          </div>
          <div className={s.rowEnd}>
            <span className={s.chip} data-tone="danger"><i /> Suspended</span>
          </div>
        </div>
        <div className={s.row}>
          <div>
            <b>Cairo Grill</b>
            <span>Restaurant · New Cairo</span>
          </div>
          <div className={s.rowEnd}>
            <span className={s.chip} data-tone="ok"><i /> Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const VIEWS = {
  customer: CustomerScene,
  partner: PartnerScene,
  rider: RiderScene,
  admin: AdminScene,
};

export default function HeroCollage() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void Promise.resolve().then(() => setPaused(true));
    }
  }, []);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setTimeout(() => {
      setActive((index) => (index + 1) % SCENES.length);
    }, CYCLE);
    return () => window.clearTimeout(timer);
  }, [active, paused]);

  const scene = SCENES[active];

  return (
    <div className={s.collage}>
      <div className={s.glowA} aria-hidden="true" />
      <div className={s.glowB} aria-hidden="true" />

      <div
        className={s.window}
        role="img"
        aria-label={`The DashZone ${scene.label.toLowerCase()} workspace`}
      >
        <div className={s.chrome}>
          <span className={s.dots} aria-hidden="true"><i /><i /><i /></span>
          <span className={s.address}>
            <Icon name="shield" size={12} />
            dashzone{scene.path}
          </span>
          <BrandMark size={18} />
        </div>
        <div className={s.stage}>
          {SCENES.map((item, index) => {
            const View = VIEWS[item.id];
            return (
              <div
                key={item.id}
                className={s.layer}
                data-on={index === active ? "" : undefined}
                aria-hidden={index === active ? undefined : "true"}
              >
                <View />
              </div>
            );
          })}
        </div>
      </div>

      <div className={s.collageBar}>
        <div className={s.pips} role="group" aria-label="Workspace previews">
          {SCENES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={s.pip}
              data-on={index === active ? "" : undefined}
              data-paused={paused ? "" : undefined}
              aria-pressed={index === active}
              onClick={() => {
                setActive(index);
                setPaused(true);
              }}
              style={{ "--cycle": `${CYCLE}ms` }}
            >
              <span>{item.label}</span>
              <i aria-hidden="true" key={`${active}-${paused}`} />
            </button>
          ))}
        </div>
        <button
          type="button"
          className={s.pause}
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? "Play the workspace previews" : "Pause the workspace previews"}
        >
          {paused ? (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.8v8.4L10 6z" fill="currentColor" /></svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5h2v9H3zM7 1.5h2v9H7z" fill="currentColor" /></svg>
          )}
        </button>
      </div>
    </div>
  );
}
