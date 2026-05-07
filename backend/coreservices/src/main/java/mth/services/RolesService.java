package mth.services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Menus;
import mth.models.Roles;
import mth.models.Rolesmapping;
import mth.repository.MenusRepository;
import mth.repository.RolesmappingRepository;
import mth.repository.RolesRepository;

@Service
public class RolesService {

    @Autowired
    RolesRepository RR;

    @Autowired
    MenusRepository MR;

    @Autowired
    RolesmappingRepository RMR;

    // ── Roles ──────────────────────────────────────────────────────────────────

    public Object getAllRoles() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Roles> roles = RR.getAllRoles();
            response.put("code", 200);
            response.put("roles", roles);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object addRole(Roles role) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (role.getRolename() == null || role.getRolename().trim().isEmpty()) {
                response.put("code", 400);
                response.put("message", "Role name cannot be empty.");
                return response;
            }
            Roles existing = RR.findByRolename(role.getRolename().trim());
            if (existing != null) {
                response.put("code", 501);
                response.put("message", "Role already exists.");
                return response;
            }
            role.setRolename(role.getRolename().trim());
            RR.save(role);
            response.put("code", 200);
            response.put("message", "Role added successfully.");
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    // ── Menus ──────────────────────────────────────────────────────────────────

    public Object getAllMenus() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Menus> menus = MR.getAllMenus();
            response.put("code", 200);
            response.put("menus", menus);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object addMenu(Menus menu) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (menu.getMenu() == null || menu.getMenu().trim().isEmpty()) {
                response.put("code", 400);
                response.put("message", "Menu name cannot be empty.");
                return response;
            }
            Menus existing = MR.findByMenu(menu.getMenu().trim());
            if (existing != null) {
                response.put("code", 501);
                response.put("message", "Menu already exists.");
                return response;
            }
            menu.setMenu(menu.getMenu().trim());
            MR.save(menu);
            response.put("code", 200);
            response.put("message", "Menu added successfully.");
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    // ── Roles Mapping ──────────────────────────────────────────────────────────

    public Object getMappedMenus(Long roleId) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Rolesmapping> mappings = RMR.findByRole(roleId);
            response.put("code", 200);
            response.put("mappings", mappings);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object saveMapping(Map<String, Object> data) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long roleId = Long.valueOf(data.get("role").toString());
            @SuppressWarnings("unchecked")
            List<Integer> midList = (List<Integer>) data.get("mids");

            // Delete existing mappings for this role and re-insert
            RMR.deleteByRole(roleId);

            for (Integer mid : midList) {
                Rolesmapping rm = new Rolesmapping();
                rm.setRole(roleId);
                rm.setMid(Long.valueOf(mid));
                RMR.save(rm);
            }

            response.put("code", 200);
            response.put("message", "Menu mapping saved successfully.");
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }
}
