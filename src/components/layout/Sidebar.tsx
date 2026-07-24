import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Clapperboard, Sparkles, Wand2 } from 'lucide-react';
import {
  Sidebar as SidebarPrimitive,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';

const navItems = [
  { to: '/', label: "Vue d'ensemble", end: true, icon: LayoutDashboard },
  { to: '/clients', label: 'Clients', end: false, icon: Users },
  { to: '/productions', label: 'Productions', end: false, icon: Clapperboard },
  { to: '/souls', label: 'Souls', end: false, icon: Sparkles },
  { to: '/nouvelle-demo', label: 'Nouvelle démo', end: false, icon: Wand2 },
];

// Style actif : fond orange plein, texte blanc (accent principal de la DA sur
// les éléments actifs de la sidebar) — remplace le style "accent pâle" par
// défaut du composant shadcn.
//
// ⚠️ Piège Tailwind : le variant `data-active:` matche sur la PRÉSENCE de
// l'attribut, pas sa valeur — or SidebarMenuButton pose toujours
// `data-active="true"` OU `data-active="false"` (jamais absent), et ses
// classes par défaut (data-active:bg-sidebar-accent...) tombent dans ce
// piège : elles s'appliquaient à TOUS les items, actifs ou non. On neutralise
// explicitement ce comportement des deux côtés (actif ET inactif) — cn()
// (tailwind-merge) fait gagner la classe la plus à droite sur un conflit,
// donc nos classes ci-dessous écrasent bien celles par défaut du composant.
const activeClass =
  'bg-sidebar-primary text-sidebar-primary-foreground data-active:bg-sidebar-primary data-active:text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground';
const inactiveClass =
  'data-active:bg-transparent data-active:font-normal data-active:text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground';

export default function Sidebar() {
  const { pathname } = useLocation();

  return (
    <SidebarPrimitive collapsible="none" className="border-r border-sidebar-border">
      <SidebarHeader className="px-4 py-5">
        <span className="text-xl font-bold tracking-tight text-foreground">obbrys</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = item.end ? pathname === item.to : pathname.startsWith(item.to);
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton asChild isActive={isActive} className={isActive ? activeClass : inactiveClass}>
                      <NavLink to={item.to} end={item.end}>
                        <item.icon />
                        <span>{item.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </SidebarPrimitive>
  );
}
