#!/bin/bash
sed -i 's/bg-\[#0D0D0D\]/bg-black\/95 backdrop-blur-3xl/g' src/components/Navbar.tsx
sed -i 's/isActive四周/isActive/g' src/components/Navbar.tsx
