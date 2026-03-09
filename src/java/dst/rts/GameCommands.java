/*
 * To change this template, choose Tools | Templates
 * and open the template in the editor.
 */
package dst.rts;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.Arrays;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

/**
 *
 * @author dst
 */
public class GameCommands extends HttpServlet {

	public String UPDATE_CMD = "u";
	public String INIT_GAME = "i";

	/**
	 * Processes requests for both HTTP <code>GET</code> and <code>POST</code> methods.
	 * @param request servlet request
	 * @param response servlet response
	 * @throws ServletException if a servlet-specific error occurs
	 * @throws IOException if an I/O error occurs
	 */
	protected void processRequest(HttpServletRequest request, HttpServletResponse response)
					throws ServletException, IOException {
		synchronized (this) {
			response.setContentType("text/html;charset=UTF-8");
			try {
				PrintWriter out = response.getWriter();
				/* TODO output your page here
				out.println("<html>");
				out.println("<head>");
				out.println("<title>Servlet GameCommands</title>");
				out.println("</head>");
				out.println("<body>");
				out.println("<h1>Servlet GameCommands at " + request.getContextPath () + "</h1>");
				out.println("</body>");
				out.println("</html>");
				 */
				Game game = null;
				String gameId = request.getParameter("g");
				String data;
				int updateFromIndex;
				String responseStr = "";
				boolean traceLog = false;
				String action = request.getParameter("a");
				if (action.equals(INIT_GAME)) {
					if (gameId == null || GameManager.gamesById.get(gameId) == null) {
						gameId = gameId == null ? Integer.toString(GameManager.gamesById.size()) : gameId;
						game = new Game();
						game.gameStart = System.currentTimeMillis();
						GameManager.gamesById.put(gameId, game);
					} else {
						game = GameManager.gamesById.get(gameId);
						game.gameStart = System.currentTimeMillis() + 1000;
						game.commands.clear();
						//game.commands.add("300;u;2;m975x425");
					}
					//responseStr = "{g:" + gameId + ",sd:" + game.tickDuration + ",cd:"+Math.round(1000/game.requestsPerSecond) + "}";
					responseStr = "{g:" + gameId + ",sd:" + game.tickDuration
									+ ",cd:" + Math.round(1000 / game.requestsPerSecond)
									+ ",rps:" + game.requestsPerSecond
									+ ",w:" + game.ticksToWait
									+ "}";
					traceLog = true;
				} else if (action.equals(UPDATE_CMD)) {
					data = request.getParameter("d");
					updateFromIndex = Integer.parseInt(request.getParameter("f"));
					game = GameManager.gamesById.get(gameId);
					if (game == null) {
						out.print("no game with id: " + gameId);
						return;
					}

					long curTick = 0;
					long executeTick = 0;
					String[] cmds = null;
					long timeDiff = (System.currentTimeMillis() - game.gameStart);
					curTick = timeDiff / game.tickDuration;
					executeTick = curTick + game.ticksToWait;
					if (data.length() > 0) {
						cmds = data.split(Game.DELIM_CMD);
						game.addCommandsAtTick(executeTick, cmds);
						traceLog = true;
					}
					responseStr = "{ct:" + Long.toString(curTick);
					responseStr += ",et:" + Long.toString(executeTick);
					int updateToIndex = game.commands.size() - (cmds == null ? 0 : cmds.length);
					if (updateToIndex > updateFromIndex) {
						cmds = game.commands.subList(updateFromIndex, updateToIndex).toArray(new String[0]);
						data = Arrays.toString(cmds);
						data = data.substring(1, data.length() - 1).replaceAll(" ", "");
						responseStr += ",d:\"" + data + "\"";
						traceLog = true;
					}
					responseStr += ",f:" + game.commands.size() + "}";
				}
				if (traceLog) {
					log(request.getQueryString() + " -> " + responseStr);
				}
				out.println(responseStr);
			} catch (Exception e) {
				log("error" + " -> " + e.getMessage());
			}
		}
	}

	// <editor-fold defaultstate="collapsed" desc="HttpServlet methods. Click on the + sign on the left to edit the code.">
	/**
	 * Handles the HTTP <code>GET</code> method.
	 * @param request servlet request
	 * @param response servlet response
	 * @throws ServletException if a servlet-specific error occurs
	 * @throws IOException if an I/O error occurs
	 */
	@Override
	protected void doGet(HttpServletRequest request, HttpServletResponse response)
					throws ServletException, IOException {
		processRequest(request, response);
	}

	/**
	 * Handles the HTTP <code>POST</code> method.
	 * @param request servlet request
	 * @param response servlet response
	 * @throws ServletException if a servlet-specific error occurs
	 * @throws IOException if an I/O error occurs
	 */
	@Override
	protected void doPost(HttpServletRequest request, HttpServletResponse response)
					throws ServletException, IOException {
		processRequest(request, response);
	}

	/**
	 * Returns a short description of the servlet.
	 * @return a String containing servlet description
	 */
	@Override
	public String getServletInfo() {
		return "Short description";
	}// </editor-fold>
}
