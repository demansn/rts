/*
 * To change this template, choose Tools | Templates
 * and open the template in the editor.
 */
package dst.rts;

import java.util.Arrays;
import java.util.ArrayList;
import java.util.HashMap;

/**
 *
 * @author dst
 */
public class Game {

	/////////////////////
	//////DELIMITERS/////
	/////////////////////
	public static final String DELIM_CMD = "_";
	public static final String DELIM_CMD_ARGS = "*";//"*"
	public static final String DELIM_LIST_ELEMENTS = ".";//""
	public static final String DELIM_RANGE = "-";//""
	/////////////////////

	public ArrayList<String> commands = new ArrayList<>();
	public ArrayList<String> cmdList = new ArrayList<>();
	public long gameStart = 0;
	// время шага
	public long ticksPerSecond = 10;
	public long tickDuration = 1000 / ticksPerSecond;
	public long requestsPerSecond = 10;
	public long ticksPerRequest = ticksPerSecond / requestsPerSecond;
	public long ticksToWait = Math.max(ticksPerRequest * 3 + 1, 2);
	public HashMap<Long, ArrayList<String>> commandsByTick = new HashMap<>();

	public Game() {
		//commands.add("300;u;2;m975x425");
	}

	public void addCommandsAtTick(long tick, String[] cmds) {
		/*ArrayList<String> currTickCommands;
		if (commandsByTick.containsKey(tick)) {
		currTickCommands = commandsByTick.get(tick);
		} else {
		currTickCommands = new ArrayList<String>();
		commandsByTick.put(tick, currTickCommands);
		}
		currTickCommands.addAll(Arrays.asList(cmds));*/
		cmdList.clear();
		cmdList.addAll(Arrays.asList(cmds));
		String s = "";
		String sp1, sp2;
		int index;
		while (cmdList.size() > 0) {
			s = cmdList.remove(0);
			index = s.indexOf(DELIM_CMD_ARGS);
			sp1 = s.substring(0, index);
			sp2 = s.substring(index);
			s = Long.toString(tick + Long.parseLong(sp1)) + sp2;
			commands.add(s);
		}
	}
}
