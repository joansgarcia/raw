package main

import (
	"context"
	"os"

	"github.com/joansgarcia/trace/core/cmd"
)

var version = "dev"

func main() {
	os.Exit(cmd.Execute(context.Background(), cmd.NewRoot(version)))
}
