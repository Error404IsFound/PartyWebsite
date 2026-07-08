import './Header.css';
import { Text } from '../Text';
import { useState } from 'react';

function Header() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      <div className="top-header">
        <div className="top-header-left">
          <Text textType="Primary">Header Text</Text>
          <div
            className="top-header-hover-group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <Text textType="Primary">Text 1</Text>
            <Text textType="Primary">Text 2</Text>
            <Text textType="Primary">Text 3</Text>
            <Text textType="Primary">Text 4</Text>
          </div>
        </div>
        <div className="top-header-right">
          <Text textType="Primary">Log In</Text>
        </div>
      </div>
      {isHovered && (
        <div className="header-hover-message">I have been hovered</div>
      )}
    </>
  );
}

export default Header;
