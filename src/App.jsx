import React, { useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, ZoomControl } from "react-leaflet";
import { Crown, MapPinned, Shield, Swords, UsersRound } from "lucide-react";
import { cityCoordinates, floatingMember, members } from "./data/members";

function buildCityStats() {
  const cities = new Map();

  members.forEach((member) => {
    if (member.floating || !member.city) {
      return;
    }

    const key = member.city;
    const current = cities.get(key) ?? {
      country: "",
      countryList: new Set(),
      city: member.city,
      coordinates: cityCoordinates[member.city],
      members: []
    };
    current.countryList.add(member.country);
    current.country = Array.from(current.countryList).join(" / ");
    current.members.push(member);
    cities.set(key, current);
  });

  return Array.from(cities.values())
    .filter((city) => city.coordinates)
    .map(({ countryList, ...city }) => city)
    .sort((a, b) => b.members.length - a.members.length || a.city.localeCompare(b.city, "zh-CN"));
}

function Sidebar({ cityStats, totalMembers }) {
  const topCities = cityStats.slice(0, 8);

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <Swords size={28} />
        </div>
        <div>
          <h1>天下一家百业成员全球据点</h1>
        </div>
      </div>

      <section className="stat-grid" aria-label="成员概览">
        <div className="stat-panel">
          <UsersRound size={20} />
          <span>成员总数</span>
          <strong>{totalMembers}</strong>
        </div>
        <div className="stat-panel">
          <MapPinned size={20} />
          <span>城市数量</span>
          <strong>{cityStats.length}</strong>
        </div>
      </section>

      <section className="ranking">
        <div className="section-title">
          <Crown size={19} />
          <h2>城市成员排行榜</h2>
        </div>
        <ol>
          {topCities.map((city, index) => (
            <li key={`${city.country}-${city.city}`}>
              <span className="rank">{String(index + 1).padStart(2, "0")}</span>
              <span className="city-name">{city.city}</span>
              <span className="country-name">{city.country}</span>
              <strong>{city.members.length}</strong>
            </li>
          ))}
        </ol>
      </section>

      <div className="guild-note">
        <Shield size={18} />
        <span>腾讯文档数据已载入，标记半径按城市成员数动态加权。</span>
      </div>
    </aside>
  );
}

function CityPopup({ city }) {
  return (
    <div className="popup-content">
      <div className="popup-heading">
        <strong>{city.city}</strong>
        <span>
          {city.country} / {city.members.length} 人
        </span>
      </div>
      <div className="member-list">
        {city.members.map((member) => (
          <article key={`${member.city}-${member.gameId}`} className="member-card">
            <b>{member.gameId}</b>
            <p>{member.comment || "暂时保持神秘。"}</p>
            {member.sidelineNote ? <div className="sideline-bubble">{member.sidelineNote}</div> : null}
          </article>
        ))}
      </div>
    </div>
  );
}

function FloatingMember({ member }) {
  const [position, setPosition] = useState({ x: 76, y: 24 });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const move = () => {
      setPosition({
        x: 16 + Math.random() * 70,
        y: 18 + Math.random() * 66
      });
    };

    move();
    const timer = window.setInterval(move, 3200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const timer = window.setTimeout(() => setIsOpen(false), 5200);
    return () => window.clearTimeout(timer);
  }, [isOpen, position]);

  if (!member) {
    return null;
  }

  return (
    <button
      className={`floating-member${isOpen ? " is-open" : ""}`}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`
      }}
      aria-label={`${member.gameId} 全球随机降落点`}
      aria-expanded={isOpen}
      type="button"
      onClick={() => setIsOpen((open) => !open)}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <span className="floating-orbit" />
      <span className="floating-core" />
      <div className="floating-card">
        <strong>{member.gameId}</strong>
        <span>
          {member.country} / {member.city}
        </span>
        <p>{member.comment}</p>
      </div>
    </button>
  );
}

export default function App() {
  const cityStats = useMemo(() => buildCityStats(), []);
  const totalMembers = members.length;
  const maxCityCount = Math.max(...cityStats.map((city) => city.members.length));

  return (
    <main className="app-shell">
      <Sidebar cityStats={cityStats} totalMembers={totalMembers} />

      <section className="map-stage" aria-label="全球成员地图">
        <div className="map-header">
          <div>
            <p className="eyebrow">Global Raid Board</p>
            <h2>欧洲视角启动，拖动地图巡视全球据点</h2>
          </div>
        </div>

        <MapContainer
          className="member-map"
          center={[49.5, 14]}
          zoom={4}
          minZoom={2}
          maxZoom={8}
          scrollWheelZoom
          worldCopyJump
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          <ZoomControl position="bottomright" />

          {cityStats.map((city) => {
            const weight = city.members.length / maxCityCount;
            const radius = 10 + weight * 18;

            return (
              <CircleMarker
                key={`${city.country}-${city.city}`}
                center={city.coordinates}
                radius={radius}
                pathOptions={{
                  color: "#2563eb",
                  weight: 2,
                  fillColor: weight > 0.75 ? "#f97316" : "#22c55e",
                  fillOpacity: 0.68,
                  opacity: 0.95
                }}
              >
                <Popup>
                  <CityPopup city={city} />
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
        <FloatingMember member={floatingMember} />
      </section>
    </main>
  );
}
