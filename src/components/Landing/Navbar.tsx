import { Avatar as AvatarButton, Badge, Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, Input, Navbar, NavbarBrand, NavbarContent, NavbarItem, User } from '@heroui/react'

import Logo from '@/assets/logo2.png'
import { Home, LogOut, Receipt, SearchIcon, ShoppingCart, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import Avatar from '@/assets/avatar.jpg';
import { useState } from 'react';
import { getRole } from '@/lib/rbac';

const NavbarComponent = () => {
  const {user, logout} = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const isCustomer = getRole(user) === 'customer'

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }
  
  return (
    <Navbar maxWidth="xl">
      <NavbarBrand>
        <Link className='flex items-center' to="/">
          <img src={Logo} alt="Mojies" width={40} />
          <p className="font-bold text-inherit ml-2 text-success-600">InBiz</p>
        </Link>
      </NavbarBrand>
      <NavbarContent className="hidden sm:flex gap-4" justify="center">
        <Input
          classNames={{
            base: "max-w-full sm:max-w-auto h-10",
            mainWrapper: "h-full",
            input: "text-small",
            inputWrapper:
              "h-full font-normal text-default-500 bg-default-400/20 dark:bg-default-500/20",
          }}
          placeholder="Cari produk atau #hashtag..."
          size="sm"
          startContent={<SearchIcon size={18} />}
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleSearch}
        />
      </NavbarContent>
      <NavbarContent justify="end">
        {isCustomer && user ? (
          <>
            <NavbarItem>
              <Button as={Link} to="/keranjang" isIconOnly variant="light" aria-label="Keranjang Belanja">
                {cartCount > 0 ? (
                  <Badge content={cartCount} color="danger" size="sm" shape="circle" className="border-none font-bold text-[10px]">
                    <ShoppingCart className="w-5 h-5 text-success-600" />
                  </Badge>
                ) : (
                  <ShoppingCart className="w-5 h-5 text-success-600" />
                )}
              </Button>
            </NavbarItem>
            <NavbarItem>
              <Button as={Link} to="/pesanan" isIconOnly variant="light" aria-label="Pesanan Saya">
                <Receipt className="w-5 h-5 text-success-600" />
              </Button>
            </NavbarItem>
            <Dropdown placement="bottom-end">
              <DropdownTrigger>
                <AvatarButton
                  as="button"
                  size="sm"
                  src={user.photo ?? undefined}
                  name={user.username}
                  imgProps={{ referrerPolicy: 'no-referrer' }}
                  className="transition-transform"
                  isBordered
                  color="success"
                />
              </DropdownTrigger>
              <DropdownMenu aria-label="Menu akun">
                <DropdownItem key="profile" isReadOnly className="h-14 gap-2 cursor-default">
                  <p className="font-semibold">{user.username}</p>
                  <p className="text-xs text-default-500">{user.email}</p>
                </DropdownItem>
                <DropdownItem key="profil" startContent={<UserRound className="w-4 h-4" />} onPress={() => navigate('/profil')}>
                  Profil Saya
                </DropdownItem>
                <DropdownItem key="pesanan" startContent={<Receipt className="w-4 h-4" />} onPress={() => navigate('/pesanan')}>
                  Pesanan Saya
                </DropdownItem>
                <DropdownItem key="logout" color="danger" startContent={<LogOut className="w-4 h-4" />} onPress={handleLogout}>
                  Keluar
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </>
        ) : user ? (
          <Dropdown>
            <DropdownTrigger>
                <User
                    as="button"
                    avatarProps={{
                    src: Avatar,
                    }}
                    className="transition-transform"
                    description={user?.email}
                    name={user?.username ?? user?.email}
                />
            </DropdownTrigger>
            <DropdownMenu aria-label="User menu">
                <DropdownItem
                    startContent={<Home />}
                    isReadOnly 
                    key="home" 
                    href={user.roles.name == "admin" ? "/dashboard" : "/dashboard/manage-my-shop"}
                    className="text-xs flex items-center gap-2">
                    Dashboard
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
        ) : (
          <>
            <NavbarItem className="hidden lg:flex">
              <Link to="/login" className='text-gray-600 text-sm'>Login Penjual</Link>
            </NavbarItem>
            
            <NavbarItem>
              <Button as={Link} color="success" className="text-white font-semibold" to="/masuk">
                Masuk
              </Button>
            </NavbarItem>
          </>
        )}
        
      </NavbarContent>
    </Navbar>
  )
}

export default NavbarComponent