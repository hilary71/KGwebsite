$(function () {
    var DIOCESE_WHATSAPP = "255746268684";
    var DIOCESE_EMAIL = "kigomadiocese@yahoo.co.uk";

    // Method chooser
    $(".donate-method").on("click", function () {
        $(".donate-method").removeClass("active");
        $(this).addClass("active");

        var method = $(this).data("method");
        $("#payment-method").val(method === "mobile" ? "Mobile Money" : "Bank Transfer");

        $(".donate-panel").removeClass("active");
        $("#panel-" + method).addClass("active");

        $("#panel-mobile").find("select, input").prop("required", method === "mobile");
        $("#panel-bank").find("input").prop("required", false);
    });

    // Amount quick-pick buttons
    $(".btn-amount").on("click", function () {
        $(".btn-amount").removeClass("active");
        $(this).addClass("active");
        $("#amount").val($(this).data("amount"));
    });
    $("#amount").on("input", function () {
        $(".btn-amount").removeClass("active");
    });

    // Submit
    $("#donate-form").on("submit", function (e) {
        e.preventDefault();

        var data = {
            Method: $("#payment-method").val(),
            "Full Name": $.trim($("#full-name").val()),
            Phone: $.trim($("#phone").val()),
            Email: $.trim($("#email").val()) || "-",
            Purpose: $("#purpose").val(),
            Amount: "TZS " + Number($("#amount").val()).toLocaleString()
        };

        if (data.Method === "Mobile Money") {
            data["Network"] = $("#mobile-network").val();
            data["Paying Number"] = $.trim($("#payer-phone").val());
        } else {
            data["Your Bank"] = $.trim($("#payer-bank").val()) || "-";
            data["Reference No."] = $.trim($("#bank-reference").val()) || "-";
        }

        var message = $.trim($("#message").val());
        if (message) {
            data.Message = message;
        }
        data.Date = new Date().toLocaleString();

        var rows = "";
        $.each(data, function (key, value) {
            rows += "<tr><td>" + key + "</td><td>" + value + "</td></tr>";
        });
        $("#summary-table").html(rows);

        var text = "*DONATION PLEDGE - Catholic Diocese of Kigoma*\n\n";
        $.each(data, function (key, value) {
            text += key + ": " + value + "\n";
        });

        $("#send-whatsapp").attr(
            "href",
            "https://wa.me/" + DIOCESE_WHATSAPP + "?text=" + encodeURIComponent(text)
        );
        $("#send-email").attr(
            "href",
            "mailto:" + DIOCESE_EMAIL +
                "?subject=" + encodeURIComponent("Donation Pledge - " + data["Full Name"]) +
                "&body=" + encodeURIComponent(text.replace(/\*/g, ""))
        );

        var target = document.getElementById("donate-result");
        $("#donate-result").addClass("show");
        if (target && target.scrollIntoView) {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    });
});
