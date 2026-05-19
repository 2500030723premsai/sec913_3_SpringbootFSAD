package mth.services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Menus;
import mth.models.Roles;
import mth.models.Users;
import mth.repository.RolesRepository;
import mth.repository.UsersRepository;

@Service
public class UsersService {
	
	@Autowired
	UsersRepository UR;
	
	@Autowired
	RolesRepository RR;

	@Autowired
	JwtService JWT;
		
	public Object signup(Users U)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			Object id = UR.checkByEmail(U.getEmail());
			if(id != null)
			{				
				response.put("code", 501);
				response.put("message", "Email ID already registered");
			}
			else
			{
				U.setRole(U.getRole() != null ? U.getRole() : 1L);  //Use selected role, default to 1 if not set
				U.setStatus(1);		//Make the status of the user as active
				
				UR.save(U);			//Insert into the database table (users)
				
				response.put("code", 200);
				response.put("message", "User account has been created.");
			}
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	public Object signin(Map<String, Object> data)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			Object role = UR.validateCredentials(data.get("username").toString(), data.get("password").toString()); 	//Validate user name and password
			if(role != null)
			{
				response.put("code", 200);
				response.put("jwt", JWT.generateJWT(data.get("username"), role)); //Generate JWT token and return as response
			}
			else
			{
				response.put("code", 404);
				response.put("message", "Invalid Credentials!");
			}
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	public Object getAllUsers(String token)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			JWT.validateJWT(token);
			List<Users> users = UR.findAll();

			// Build role id -> name map
			List<Roles> roles = RR.getAllRoles();
			Map<Long, String> roleMap = new HashMap<>();
			for (Roles r : roles) roleMap.put(r.getRole(), r.getRolename());

			List<Map<String, Object>> userList = new java.util.ArrayList<>();
			for (Users u : users) {
				Map<String, Object> row = new HashMap<>();
				row.put("id", u.getId());
				row.put("fullname", u.getFullname());
				row.put("email", u.getEmail());
				row.put("phone", u.getPhone());
				row.put("role", u.getRole());
				row.put("rolename", roleMap.getOrDefault(u.getRole(), "Role " + u.getRole()));
				row.put("status", u.getStatus() == 1 ? "Active" : "Inactive");
				userList.add(row);
			}

			response.put("code", 200);
			response.put("users", userList);
			response.put("count", (long) userList.size());
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object uinfo(String token)
	{
		Map<String, Object> response = new HashMap<>();
		try
		{
			Map<String, Object> payload = JWT.validateJWT(token);
	        String email = (String) payload.get("username");
	        Users U = UR.findByEmail(email);
	        
	        List<Menus> menuList = UR.getMenus(U.getRole());
			
	        response.put("code", 200);
	        response.put("fullname", U.getFullname());
	        response.put("menulist", menuList);
		}catch(Exception e)
		{
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
}
