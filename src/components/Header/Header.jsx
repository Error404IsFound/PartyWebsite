import './Header.css';
import { Text } from '../Text';
import { useState } from 'react';
import { Button } from '../../components/Button';

function Header({ sticky = false }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const headerText = ['Header 1', 'Header 2', 'Header 3', 'Header 4'];
  const navItems = [
    <div>Text 1</div>,
    <div>Text 2</div>,
    <div>Text 3</div>,
    <div>Text 4</div>,
  ];

  return (
    <div className={sticky ? 'header header--sticky' : 'header'}>
      <div className="top-header">
        <div className="top-header-left">
          <Text>Header Text</Text>
          <div className="top-header-hover-group">
            {navItems.map((label, index) => (
              <Text
                key={label}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {label}
              </Text>
            ))}
          </div>
        </div>
        <div className="top-header-right">
          <Button>Log In</Button>
        </div>
      </div>
      {hoveredIndex !== null && (
        <div className="header-hover-message">{headerText[hoveredIndex]}</div>
      )}
    </div>
  );
}

export default Header;
