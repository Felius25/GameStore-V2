import { FaXbox, FaPlaystation, FaSteam, FaWindows } from "react-icons/fa";
import { BsNintendoSwitch } from "react-icons/bs"

import "./PlatformIcon.css"

const PlatformIcon = ({ platform }) => {
  const name = platform?.toLowerCase().trim() || '';

  
  if (name.includes('xbox')) {
    return <FaXbox className="platform-icon" />;
  }

  if (name.includes('playstation') || name.includes('ps') || name.includes('sony')) {
    return <FaPlaystation className="platform-icon" />;
  }

  if (name.includes('pc') || name.includes('windows') || name.includes('computer')) {
    return <FaWindows className="platform-icon" />;
  }

  if (name.includes('nintendo') || name.includes('switch')) {
    return <BsNintendoSwitch className="platform-icon" />;
  }

  if (name.includes('steam')) {
    return <FaSteam className="platform-icon" />;
  }

  return <span style={{ fontSize: '10px', color: '#ff4a4a' }}>[{platform}]</span>;
};

export default PlatformIcon;