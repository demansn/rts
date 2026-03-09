
function runTests(){
	var func;// value of test func

	//validate method of testing facilities (obj1 == obj2)
	func = function(){
		var objTest1 = {
			functionObj: function(){
				var arg = 1;
				return arg;
			},
			nullObj:null,
			intObj: 100,
			stringObj: "test 1",
			arrayObj:[1,2,"string"],
			objObj:{
				nullObj:null,
				intObj: 100,
				stringObj: "test 1",
				arrayObj:[1,2,"string"]
			}
		}
		var objTest2 = {
			functionObj: function(){
				var arg = 1;
				return arg;
			},
			nullObj:null,
			intObj: 100,
			stringObj: "test 1",
			arrayObj:[1,2,"string"],
			objObj:{
				nullObj:null,
				intObj: 100,
				stringObj: "test 1",
				arrayObj:[1,2,"string"]
			}
		}
		return comparisonArguments(objTest1,objTest2);
	};
	addAssertEquals(func, true, "comparisonArguments() objTest1 == objTest2");
	//validate method of testing facilities (obj1 != obj2)
	func = function(){
		var objTest1 = {
			nullObj:null,
			intObj: 100,
			stringObj: "test 1",
			arrayObj:[1,2,"string"],
			objObj:{
				nullObj:null,
				intObj: 100,
				stringObj: "test 1",
				arrayObj:[1,2,"string"]
			}
		}
		var objTest2 = {
			nullObj:null,
			intObj: 100,
			stringObj: "test 1",
			arrayObj:[1,2,"string"],
			objObj:{
				nullObj:null,
				intObj: 50,
				stringObj: "test 1",
				arrayObj:[1,2,"string"]
			}
		}
		return comparisonArguments(objTest1,objTest2);
	};
	addAssertEquals(func, false, "comparisonArguments() objInt_1 != objInt_2");

	//validate method of testing facilities (obj1 != obj2)
	func = function(){
		var objTest1 = {
			nullObj:null,
			intObj: 100,
			stringObj: "test 1",
			arrayObj:[1,2,"string"],
			objObj:{
				nullObj:null,
				intObj: 100,
				stringObj: "test 1",
				arrayObj:[1,2,"string"]
			}
		}
		var objTest2 = {
			nullObj:null,
			intObj: 100,
			stringObj: "1sftest 1",
			arrayObj:[1,2,"string"],
			objObj:{
				nullObj:null,
				intObj: 50,
				stringObj: "test 1",
				arrayObj:[1,2,"string"]
			}
		}
		return comparisonArguments(objTest1,objTest2);
	};
	addAssertEquals(func, false, "comparisonArguments() objString_1 != objString_2");

	//validate method of testing facilities (obj1 != obj2)
	func = function(){
		var objTest1 = {
			nullObj:6,
			intObj: 100,
			stringObj: "test 1",
			arrayObj:[1,2,"string"],
			objObj:{
				nullObj:null,
				intObj: 100,
				stringObj: "test 1",
				arrayObj:[1,2,"string"]
			}
		}
		var objTest2 = {
			nullObj:null,
			intObj: 100,
			stringObj: "1sftest 1",
			arrayObj:[1,2,"string"],
			objObj:{
				nullObj:null,
				intObj: 50,
				stringObj: "test 1",
				arrayObj:[1,2,"string"]
			}
		}
		return comparisonArguments(objTest1,objTest2);
	};
	addAssertEquals(func, false, "comparisonArguments() objNull_1 != objNull_2");

	//validate method of testing facilities (obj1 != obj2)
	func = function(){
		var objTest1 = {
			nullObj:null,
			intObj: 100,
			stringObj: "test 1",
			arrayObj:[1,2,"string"],
			objObj:{
				nullObj:null,
				intObj: 100,
				stringObj: "test 1",
				arrayObj:[1,2,"string"]
			}
		}
		var objTest2 = {
			nullObj:null,
			intObj: 100,
			stringObj: "1sftest 1",
			arrayObj:[1,2,"string"],
			objObj:{
				nullObj:null,
				intObj: 100,
				stringObj: "test 1",
				arrayObj:[1,2,"string"],
				fail: true
			}
		}
		return comparisonArguments(objTest1,objTest2);
	};
	addAssertEquals(func, false, "comparisonArguments() objObj1 != objObj2");

	//validate method of testing facilities (obj1 != obj2)
	func = function(){
		var objTest1 = {
			nullObj:null,
			intObj: 100,
			stringObj: "test 1",
			arrayObj:[1,2,"string"]
		}
		var objTest2 = 12;

		return comparisonArguments(objTest1,objTest2);
	};
	addAssertEquals(func, false, "comparisonArguments() obj1 != obj2");

	// validate optimized activeObjects list generation
	func = function(){
		var objArray = [0,1,2,3,4,6,7,8,9];
		for(var i = 0; i<objArray.length;i++){
			var obj = {};
			obj.ID = objArray[i];
			objArray[i] = obj;
		}
		return generateOptimizedIdList(objArray, function(){
			return true;
		});
	};
	addAssertEquals(func, "0-4.6-9", "generateOptimizedIdList()");

	// validate optimized activeObjects list parsing
	func = function(){
		return getIdListFromRange("0-4.6-9").toString();
	};
	addAssertEquals(func, "0,1,2,3,4,6,7,8,9", "getIdListFromRange()");


	// validate optimized activeObjects list generation, complex
	func = function(){
		var objArray = [0,1,3,5,7,8];
		for(var i = 0; i<objArray.length;i++){
			var obj = {};
			obj.ID = objArray[i];
			objArray[i] = obj;
		}
		return generateOptimizedIdList(objArray, function(){
			return true;
		});
	};
	addAssertEquals(func, "0-.3.5.7-", "generateOptimizedIdList() complex");

	// validate optimized activeObjects list parsing, complex
	func = function(){
		return getIdListFromRange("0-2.4.7-").toString();
	};
	addAssertEquals(func, "0,1,2,4,7,8", "getIdListFromRange() complex");

	// validate optimized activeObjects list parsing, complex 2
	func = function(){
		return getIdListFromRange("10-2t.3-z").toString();
	};
	addAssertEquals(func, getIdListFromRange("10-.12-2t.3-x.y-").toString(), "getIdListFromRange() complex 2");

}

