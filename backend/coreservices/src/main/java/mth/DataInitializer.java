package mth;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import mth.models.Menus;
import mth.models.Roles;
import mth.models.Rolesmapping;
import mth.repository.MenusRepository;
import mth.repository.RolesmappingRepository;
import mth.repository.RolesRepository;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired RolesRepository RR;
    @Autowired MenusRepository MR;
    @Autowired RolesmappingRepository RMR;

    // Default roles: id 1=admin, 2=User, 3=Manager
    private static final String[][] DEFAULT_ROLES = {
        {"admin"}, {"User"}, {"Manager"}
    };

    // Default menus with icon filenames
    private static final String[][] DEFAULT_MENUS = {
        {"Dashboard",    "dashboard.png"},
        {"User Manager", "usermanager.png"},
        {"Task Manager", "taskmanager.png"},
        {"My Profile",   "myprofile.png"},
        {"My Task",      "mytask.png"},
        {"Roles",        "usermanager.png"}
    };

    @Override
    public void run(String... args) throws Exception {

        // ── 1. Seed roles ──────────────────────────────────────────────────────
        for (String[] r : DEFAULT_ROLES) {
            if (RR.findByRolename(r[0]) == null) {
                Roles role = new Roles();
                role.setRolename(r[0]);
                RR.save(role);
                System.out.println("[Init] Created role: " + r[0]);
            }
        }

        // ── 2. Seed menus ──────────────────────────────────────────────────────
        for (String[] m : DEFAULT_MENUS) {
            if (MR.findByMenu(m[0]) == null) {
                Menus menu = new Menus();
                menu.setMenu(m[0]);
                menu.setIcon(m[1]);
                MR.save(menu);
                System.out.println("[Init] Created menu: " + m[0]);
            }
        }

        // ── 3. Map ALL menus to admin (role=1) ────────────────────────────────
        Roles adminRole = RR.findByRolename("admin");
        if (adminRole != null) {
            Long adminRoleId = adminRole.getRole();
            List<Menus> allMenus = MR.getAllMenus();
            List<Rolesmapping> existing = RMR.findByRole(adminRoleId);
            List<Long> mappedMids = existing.stream()
                    .map(Rolesmapping::getMid).toList();

            for (Menus menu : allMenus) {
                if (!mappedMids.contains(menu.getMid())) {
                    Rolesmapping rm = new Rolesmapping();
                    rm.setRole(adminRoleId);
                    rm.setMid(menu.getMid());
                    RMR.save(rm);
                    System.out.println("[Init] Mapped menu '" + menu.getMenu() + "' to Admin");
                }
            }
        }

        // ── 4. Map basic menus to User (role=2): Dashboard, My Profile, My Task
        Roles userRole = RR.findByRolename("User");
        if (userRole != null) {
            Long userRoleId = userRole.getRole();
            String[] userMenus = {"Dashboard", "My Profile", "My Task"};
            List<Rolesmapping> existing = RMR.findByRole(userRoleId);
            List<Long> mappedMids = existing.stream()
                    .map(Rolesmapping::getMid).toList();

            for (String menuName : userMenus) {
                Menus menu = MR.findByMenu(menuName);
                if (menu != null && !mappedMids.contains(menu.getMid())) {
                    Rolesmapping rm = new Rolesmapping();
                    rm.setRole(userRoleId);
                    rm.setMid(menu.getMid());
                    RMR.save(rm);
                    System.out.println("[Init] Mapped menu '" + menuName + "' to User");
                }
            }
        }

        // ── 5. Map basic menus to Manager (role=3): Dashboard, Task Manager, My Profile, My Task
        Roles managerRole = RR.findByRolename("Manager");
        if (managerRole != null) {
            Long managerRoleId = managerRole.getRole();
            String[] managerMenus = {"Dashboard", "Task Manager", "My Profile", "My Task"};
            List<Rolesmapping> existing = RMR.findByRole(managerRoleId);
            List<Long> mappedMids = existing.stream()
                    .map(Rolesmapping::getMid).toList();

            for (String menuName : managerMenus) {
                Menus menu = MR.findByMenu(menuName);
                if (menu != null && !mappedMids.contains(menu.getMid())) {
                    Rolesmapping rm = new Rolesmapping();
                    rm.setRole(managerRoleId);
                    rm.setMid(menu.getMid());
                    RMR.save(rm);
                    System.out.println("[Init] Mapped menu '" + menuName + "' to Manager");
                }
            }
        }

        // ── 6. Remove unwanted menus (Payment Manager, teaching) ──────────────
        String[] menusToDelete = {"Payment Manager", "teaching"};
        for (String menuName : menusToDelete) {
            Menus menu = MR.findByMenu(menuName);
            if (menu != null) {
                RMR.deleteByMid(menu.getMid());
                MR.delete(menu);
                System.out.println("[Init] Deleted menu: " + menuName);
            }
        }

        System.out.println("[Init] Data initialization complete.");
    }
}
