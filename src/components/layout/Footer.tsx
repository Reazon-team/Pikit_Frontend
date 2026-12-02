import React from 'react';

// 본문과 같은 틀(1280 안쪽 여백 px-4 md:px-6)이라 왼쪽 줄이 맞는다
const Footer = () => {
  return (
    <footer className="w-full bg-bg-100 py-6">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <p className="text-caption text-gr-200">
          © 2026 pikit. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export { Footer };
