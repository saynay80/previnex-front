import React from 'react';

const StatsCard = ({
  stats = [],
  title = "",
  height = "",
  gap = "14px",
  className = "",
  containerPadding = "15px",  // Nuevo prop para el padding del contenedor
  itemPadding = "10px"        // Nuevo prop para el padding de los elementos individuales
}) => {
  const iconPaths = {
    bookmark: {
      path: "M17 15.245v6.872a.5.5 0 0 1-.757.429L12 20l-4.243 2.546a.5.5 0 0 1-.757-.43v-6.87a8 8 0 1 1 10 0zm-8 1.173v3.05l3-1.8 3 1.8v-3.05A7.978 7.978 0 0 1 12 17a7.978 7.978 0 0 1-3-.582zM12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z",
      viewBox: "0 0 24 24"
    },
    palette: {
      path: "M16 16c1.657 0 3 1.343 3 3s-1.343 3-3 3-3-1.343-3-3 1.343-3 3-3zM6 12c2.21 0 4 1.79 4 4s-1.79 4-4 4-4-1.79-4-4 1.79-4 4-4zm10 6c-.552 0-1 .448-1 1s.448 1 1 1 1-.448 1-1-.448-1-1-1zM6 14c-1.105 0-2 .895-2 2s.895 2 2 2 2-.895 2-2-.895-2-2-2zm8.5-12C17.538 2 20 4.462 20 7.5S17.538 13 14.5 13 9 10.538 9 7.5 11.462 2 14.5 2zm0 2C12.567 4 11 5.567 11 7.5s1.567 3.5 3.5 3.5S18 9.433 18 7.5 16.433 4 14.5 4z",
      viewBox: "0 0 24 24"
    },
    layers: {
      path: "M20.083 15.2l1.202.721a.5.5 0 0 1 0 .858l-8.77 5.262a1 1 0 0 1-1.03 0l-8.77-5.262a.5.5 0 0 1 0-.858l1.202-.721L12 20.05l8.083-4.85zm0-4.7l1.202.721a.5.5 0 0 1 0 .858L12 17.65l-9.285-5.571a.5.5 0 0 1 0-.858l1.202-.721L12 15.35l8.083-4.85zm-7.569-9.191l8.771 5.262a.5.5 0 0 1 0 .858L12 13 2.715 7.429a.5.5 0 0 1 0-.858l8.77-5.262a1 1 0 0 1 1.03 0zM12 3.332L5.887 7 12 10.668 18.113 7 12 3.332z",
      viewBox: "0 0 24 24"
    },
    activity: {
      path: "M12 20h8v2h-8C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10a9.956 9.956 0 0 1-2 6h-2.708A8 8 0 1 0 12 20zm0-10a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm-4 4a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm8 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm-4 4a2 2 0 1 1 0-4 2 2 0 0 1 0 4z",
      viewBox: "0 0 24 24"
    },
    "shopping-bag": {
      path: "M7 8V6a5 5 0 0 1 10 0v2h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h3zm0 2H5v10h14V10h-2v2h-2v-2H9v2H7v-2zm2-2h6V6a3 3 0 0 0-6 0v2z",
      viewBox: "0 0 24 24"
    },
    truck: {
      path: "M17 8h3v12h-3v2.5a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5V20H9v2.5a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5V20H4V8h3V6.5a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 .5.5V8zM6 10v6h2v-6H6zm10 0v6h2v-6h-2zM7.5 8a.5.5 0 0 0-.5.5v9a.5.5 0 0 0 .5.5h9a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-9zM15 7V4H9v3h6z",
      viewBox: "0 0 24 24"
    },
    users: {
      path: "M2 22a8 8 0 1 1 16 0h-2a6 6 0 1 0-12 0H2zm8-9c-3.315 0-6-2.685-6-6s2.685-6 6-6 6 2.685 6 6-2.685 6-6 6zm0-2c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm8.284 3.703A8.002 8.002 0 0 1 23 22h-2a6.001 6.001 0 0 0-3.537-5.473l.82-1.824zm-.688-11.29A5.5 5.5 0 0 1 21 8.5a5.499 5.499 0 0 1-5 5.478v-2.013a3.5 3.5 0 0 0 1.041-6.609l.555-1.943z",
      viewBox: "0 0 24 24"
    },
    "trending-up": {
      path: "M16.5 3C19.538 3 22 5.5 22 9c0 7-7.5 11-10 12.5-1.977-1.186-7.083-3.937-9.131-8.499L1 13v-2h1.21l2.033 1.441C5.303 10.462 7.13 7.72 8.312 6.46L9 5.5l1.91 1.527L12.871 6h3.126L16.2 8H19v2h-4.17l-2.196 4H10.5l-1.37-1.235C8.142 14.118 7.39 14.863 6.5 16H4.5c2.351-4.321 5.966-8.703 7.5-9.861V4h-.5C10.5 4 9 4.5 7.5 5.5V3C9 2 11.67 2 14 2h2.5v1z",
      viewBox: "0 0 24 24"
    },
    "dollar-sign": {
      path: "M14 13h2.5l1.5 1.5v5H5v-5L6.5 13H9v-1.882c-.482.121-.981.192-1.5.192a4.5 4.5 0 1 1 0-9c1.061 0 2.035.37 2.804.983A4 4 0 0 1 17 6.5v.5h-2v-.5a2 2 0 0 0-2-2 2 2 0 0 0-1.5.678A4.511 4.511 0 0 1 12.5 8a4.49 4.49 0 0 1-3.5 4.382V13zm-2-7.993h-3a2.5 2.5 0 0 0 0 5 2.5 2.5 0 0 0 2-1.002v-4.05c.312.047.634.079.965.093L12 5.008v.036a2.5 2.5 0 0 0 0 4.956v.998H7l-1 1v3h12v-3l-1-1h-5v-.964l.004-.03A2.5 2.5 0 0 0 14 7.5V5.008zm-2.5 1.993a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1z",
      viewBox: "0 0 24 24"
    },
    "credit-card": {
      path: "M4 15h16v5H4v-5zM3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v8h16V5H4zm3 11h4v2H7v-2zm8 0h3v2h-3v-2z",
      viewBox: "0 0 24 24"
    },
    "bar-chart": {
      path: "M3 12h4v9H3v-9zm14-4h4v13h-4V8zm-7-6h4v19h-4V2z",
      viewBox: "0 0 24 24"
    },
    award: {
      path: "M17 15V7H7v8h10zm0 2H7v2h10v-2zm2-9h-3V5H8v3H5a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1zM8 7h8V5H8v2z",
      viewBox: "0 0 24 24"}
  };

  const statsContainerStyle = {
    width: "100%",
    height,
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: '1fr 1fr',
    gap,
    overflow: 'visible'
  };

  return (
    <div className={className} style={{ padding: containerPadding }}>
      {title && <h3 className="text-center mb-3" style={{ fontSize: "1.1rem", fontWeight: "600" }}>{title}</h3>}
      <div style={statsContainerStyle}>
        {stats.map((item, index) => (
          <div
            key={index}
            style={{
              backgroundColor: item.bgColor,
              borderRadius: '10px',
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: itemPadding,  // Padding para cada elemento de estadística
              transition: 'all 350ms ease-in-out'
            }}
            className="stats-item"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox={iconPaths[item.icon]?.viewBox || "0 0 24 24"}
              width="40"
              height="40"
              style={{ marginBottom: '7px' }}
            >
              <path fill="none" d="M0 0h24v24H0z"></path>
              <path d={iconPaths[item.icon]?.path || ""} fill={item.color}></path>
            </svg>
            <span style={{ fontSize: '25px', fontWeight: 600 }}>{item.quantity}</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: item.color }}>{item.text}</span>
          </div>
        ))}
      </div>
      <style>{`
        .stats-item:hover {
          transform: scale(1.05);
          z-index: 10;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

export default StatsCard;