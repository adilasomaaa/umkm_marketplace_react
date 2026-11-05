import { useAuth } from '@/context/AuthContext';
import { Button } from '@heroui/button'
import { Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, User } from '@heroui/react';
import { KeyRound, LogOut, Mail, Menu, UserRound } from 'lucide-react';
import React from 'react'
import { Link, useNavigate } from 'react-router-dom';
import Avatar from '@/assets/avatar.jpg';

interface HeaderProps {
    setOpenMobile: React.Dispatch<React.SetStateAction<boolean>>; 
}

const Header: React.FC<HeaderProps> = ({ setOpenMobile }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    
  return (
    <header className="h-16 border-b border-gray-200 flex items-center px-4 gap-3">
        <Button
            isIconOnly
            variant="light"
            className="md:hidden"
            onPress={() => setOpenMobile(true)}
            aria-label="Open menu"
        >
            <Menu className="h-5 w-5" />
        </Button>

        <Link to="/dashboard" className="font-semibold hidden md:inline">
            Dashboard
        </Link>

        <div className="ml-auto flex items-center gap-2 p-4">
            <Dropdown>
                <DropdownTrigger>
                    <User
                        as="button"
                        avatarProps={{
                        isBordered: true,
                        src: Avatar,
                        }}
                        className="transition-transform"
                        description={user?.email}
                        name={user?.username ?? user?.email}
                    />
                </DropdownTrigger>
                <DropdownMenu aria-label="User menu">
                    <DropdownItem
                        startContent={<Mail />}
                        key="email" 
                        isReadOnly 
                        className="text-xs flex items-center gap-2">
                        {user?.email}
                    </DropdownItem>
                    <DropdownItem
                        startContent={<UserRound />}
                        key="profile"
                        onPress={() => navigate('/dashboard/profile')}
                        endContent={user?.mustChangePassword ? <KeyRound className="h-4 w-4 text-warning" /> : null}
                        className="flex items-center gap-2">
                        Profil Saya
                    </DropdownItem>
                    <DropdownItem 
                        startContent={<LogOut />}
                        key="logout" 
                        color="primary" 
                        onPress={() => logout()} 
                        className="flex items-center gap-2">
                        Logout
                    </DropdownItem>
                </DropdownMenu>
            </Dropdown>
        </div>
    </header>
  )
}

export default Header