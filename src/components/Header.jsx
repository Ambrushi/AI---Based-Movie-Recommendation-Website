import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import VisionMarquee from './VisionMarquee';

const Header = ({ activeRegion, setActiveRegion, activeCategory, setActiveCategory, watchlistCount }) => {
  return (
    <div className="header-wrapper">
      {/* Purpose & Vision Ticker Bar */}
      <VisionMarquee />
    </div>
  );
};

export default Header;
